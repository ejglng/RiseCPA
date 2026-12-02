-- =====================================================================
-- Migration 10 · Approval route: secondary partner and away cover
-- Data layer: getApprovalRoute(), chooseApprovers()
-- =====================================================================

-- Who approves, in this order of preference:
-- 1. the department's lead partner
-- 2. the lead partner's secondary partner (covers when the lead is away; signs second when the category needs two approvers)
-- 3. the partners the submitter chose, when 1 and 2 can't
-- A partner is skipped when they are Away or they are the submitter
-- (a Partner never approves their own work). A category can also name their own approvers.

-- Can this person take a review for this submitter?
create function partner_is_available(person uuid, submitter uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles
    where user_id = person
      and role = 'partner'
      and not is_away
      and user_id <> submitter
      and firm_id = (select firm_id from profiles where user_id = submitter)
  );
$$;

-- Picks the approvers still needed. Used for the preview on the submit screen and for the real thing.
-- already_assigned: partners who already have this submission
-- chosen: partners the submitter picked
create function pick_approvers(department uuid, doc_category text, submitter uuid,
                               already_assigned uuid[] default '{}', chosen uuid[] default '{}')
returns table (partner_id uuid, assigned_as text, covering_for_id uuid, note text)
language plpgsql stable security definer set search_path = public as $$
declare
  rule publishing_rules;
  lead uuid;
  secondary uuid;
  usual uuid[];
  candidate uuid;
  taken uuid[] := already_assigned;
  still_needed int;
begin
  select * into rule from publishing_rules
  where firm_id = (select firm_id from departments where id = department) and category = doc_category;
  still_needed := coalesce(rule.approvers_needed, 1) - cardinality(already_assigned);

  select lead_partner_id into lead from departments where id = department;
  select secondary_partner_id into secondary from profiles where user_id = lead;

  -- the usual approvers: the category's named partners, or the lead partner then their secondary partner
  if cardinality(rule.named_approver_ids) > 0 then
    usual := rule.named_approver_ids;
  else
    usual := array[lead, secondary];
  end if;

  -- go through the usual approvers first, then the chosen ones, until enough are found
  foreach candidate in array usual || chosen loop
    exit when still_needed <= 0;
    continue when candidate is null
               or candidate = any (taken)
               or not partner_is_available(candidate, submitter);

    partner_id := candidate;
    covering_for_id := null;
    note := null;
    if not (candidate = any (usual)) then
      assigned_as := 'chosen';
      note := 'Chosen by the submitter: the usual partners are unavailable.';
    elsif cardinality(rule.named_approver_ids) > 0 then
      assigned_as := 'named';
    elsif candidate = lead then
      assigned_as := 'lead';
    elsif not partner_is_available(lead, submitter) then
      assigned_as := 'cover';
      covering_for_id := lead;
      note := 'Covering for ' || (select full_name from profiles where user_id = lead)
              || ': the usual partner is unavailable.';
    else
      assigned_as := 'secondary';
    end if;

    return next;                       -- adds this row to the result
    taken := taken || candidate;
    still_needed := still_needed - 1;
  end loop;
end $$;

-- Approved once every required partner has approved and nobody is still waiting to sign
create function check_if_approved(submission uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  sub submissions;
  needed int;
  approvals int;
  waiting int;
begin
  select * into sub from submissions where id = submission;
  select coalesce(approvers_needed, 1) into needed from publishing_rules
  where firm_id = sub.firm_id and category = sub.category;
  select count(*) into approvals from review_signoffs where submission_id = submission and decision = 'approve';
  select count(*) into waiting   from review_signoffs where submission_id = submission and signed_at is null;

  if sub.status = 'under_review' and approvals >= coalesce(needed, 1) and waiting = 0 then
    update submissions set status = 'approved' where id = submission;
    perform send_notification(sub.submitted_by, 'approved', submission,
                              'Approved: ' || sub.title || ' is waiting to be published.');
    perform notify_publishers(sub.department_id, submission, 'Ready to publish: ' || sub.title);
    perform write_audit(sub.firm_id, 'approved', submission);
  end if;
end $$;

-- route_submission: give a submission the approvers
-- Runs inside submit_draft, return_for_approval and set_away. The app calls it as chooseApprovers()
-- when the submitter picks partners. Running it again only fills places that are still empty.
create function route_submission(p_submission_id uuid, p_chosen_partner_ids uuid[] default '{}')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sub submissions;
  pick record;
  needed int;
  assigned int;
begin
  select * into sub from submissions where id = p_submission_id for update;   -- one change at a time
  if sub.id is null or sub.firm_id <> my_firm_id() then
    raise exception 'Submission not found';
  end if;
  if cardinality(p_chosen_partner_ids) > 0 then
    if sub.submitted_by <> auth.uid() then
      raise exception 'Only the submitter can choose approvers';
    end if;
    if sub.status <> 'submitted' then
      raise exception 'This submission already has its approvers';
    end if;
  end if;
  if sub.status not in ('submitted', 'under_review') then
    return jsonb_build_object('submission_id', sub.id, 'status', sub.status, 'needs_approvers', false);
  end if;

  -- add the approvers still needed
  for pick in
    select * from pick_approvers(sub.department_id, sub.category, sub.submitted_by,
                                 array(select partner_id from review_signoffs where submission_id = sub.id),
                                 p_chosen_partner_ids)
  loop
    insert into review_signoffs (firm_id, submission_id, partner_id, assigned_as, covering_for_id, note)
    values (sub.firm_id, sub.id, pick.partner_id, pick.assigned_as, pick.covering_for_id, pick.note);
    perform send_notification(pick.partner_id, 'review_assigned', sub.id,
                              'Review requested: ' || sub.title || coalesce(' · ' || pick.note, ''));
  end loop;

  -- enough approvers? → Under Review. Not enough? → stays Submitted and the submitter is told.
  select coalesce(approvers_needed, 1) into needed from publishing_rules
  where firm_id = sub.firm_id and category = sub.category;
  select count(*) into assigned from review_signoffs where submission_id = sub.id;

  if assigned >= coalesce(needed, 1) then
    update submissions set status = 'under_review' where id = sub.id;
    perform check_if_approved(sub.id);
  else
    update submissions set status = 'submitted' where id = sub.id;
    if exists (select 1 from profiles p
               where p.firm_id = sub.firm_id and partner_is_available(p.user_id, sub.submitted_by)
                 and p.user_id not in (select partner_id from review_signoffs where submission_id = sub.id)) then
      perform send_notification(sub.submitted_by, 'choose_approvers', sub.id,
                                'Choose approvers for ' || sub.title || ': the usual partners are unavailable.');
    else
      perform send_notification(sub.submitted_by, 'all_partners_away', sub.id,
                                'Every partner is away. ' || sub.title || ' will wait until one is back.');
    end if;
  end if;

  perform write_audit(sub.firm_id, 'route', sub.id,
    jsonb_build_object('approvers', (select jsonb_agg(jsonb_build_object('partner_id', partner_id,
                                       'assigned_as', assigned_as, 'covering_for_id', covering_for_id))
                                     from review_signoffs where submission_id = sub.id)));

  select * into sub from submissions where id = sub.id;
  return jsonb_build_object('submission_id', sub.id, 'status', sub.status, 'needs_approvers', sub.status = 'submitted');
end $$;

-- getApprovalRoute(): who would review, shown on the submit screen before saving
create function get_approval_route(p_department_id uuid, p_category text, p_change_type text default 'new')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  needed int;
  approvers jsonb;
begin
  if p_change_type = 'minor' then
    return jsonb_build_object('skips_review', true, 'approvers', '[]'::jsonb, 'needs_choice', false,
                              'message', 'Minor update: goes straight to the publish queue.');
  end if;

  select coalesce(approvers_needed, 1) into needed from publishing_rules
  where firm_id = my_firm_id() and category = p_category;

  select coalesce(jsonb_agg(jsonb_build_object(
           'partner_id', p.partner_id,
           'partner_name', (select full_name from profiles where user_id = p.partner_id),
           'assigned_as', p.assigned_as,
           'note', p.note)), '[]'::jsonb)
  into approvers
  from pick_approvers(p_department_id, p_category, auth.uid()) p;

  return jsonb_build_object(
    'skips_review', false,
    'approvers', approvers,
    'needs_choice', jsonb_array_length(approvers) < coalesce(needed, 1),
    'available_partners', (select coalesce(jsonb_agg(jsonb_build_object('user_id', user_id, 'full_name', full_name)
                                                     order by full_name), '[]'::jsonb)
                           from profiles
                           where firm_id = my_firm_id() and partner_is_available(user_id, auth.uid())));
end $$;

-- who can run these functions
revoke execute on function partner_is_available, pick_approvers, check_if_approved, route_submission,
  get_approval_route from public, anon;
grant execute on function route_submission, get_approval_route to authenticated;