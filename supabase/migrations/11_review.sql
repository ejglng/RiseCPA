-- =====================================================================
-- Migration 11 · Partner review
-- Data layer: getReviewQueue(), getSubmission(), reviewSubmission()
-- =====================================================================

create function review_submission(
  p_submission_id uuid,
  p_decision text,
  p_comment text default null,
  p_edited_name text default null,
  p_edited_version text default null,
  p_group_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sub submissions;
  my_signoff review_signoffs;
  clean_name text;
begin
  select * into sub from submissions where id = p_submission_id for update;
  if sub.id is null then
    raise exception 'Submission not found';
  end if;

  -- only a partner assigned to this submission, who hasn't signed yet, can decide
  select * into my_signoff from review_signoffs
  where submission_id = sub.id and partner_id = auth.uid() and signed_at is null;
  if my_signoff.id is null then
    raise exception 'This submission is not waiting for your review';
  end if;
  if sub.status <> 'under_review' then
    raise exception 'This submission is %, not under review', replace(sub.status, '_', ' ');
  end if;
  if p_decision not in ('approve', 'request_changes', 'reject') then
    raise exception 'Decision must be approve, request_changes or reject';
  end if;
  if p_decision <> 'approve' and coalesce(trim(p_comment), '') = '' then
    raise exception 'Add a comment so the submitter knows why';
  end if;
  if p_decision = 'approve' and sub.storage_path is null then
    raise exception 'This is an idea with no file yet: request changes and ask for the file';
  end if;

  -- corrections: the version (also inside the name) and the name itself
  if coalesce(trim(p_edited_version), '') <> '' then
    if not is_version(trim(p_edited_version)) then
      raise exception 'A version looks like v8 or v8.1';
    end if;
    update submissions
    set proposed_name = replace(proposed_name, proposed_version, trim(p_edited_version)),
        proposed_version = trim(p_edited_version)
    where id = sub.id;
  end if;
  if coalesce(trim(p_edited_name), '') <> '' then
    clean_name := regexp_replace(trim(p_edited_name), '[^A-Za-z0-9._-]', '', 'g');
    update submissions set proposed_name = clean_name where id = sub.id;
  end if;

  -- record the decision
  insert into reviews (firm_id, submission_id, partner_id, decision, comment, edited_name, edited_version, group_note)
  values (sub.firm_id, sub.id, auth.uid(), p_decision, p_comment, clean_name, p_edited_version, p_group_note);
  update review_signoffs set decision = p_decision, signed_at = now() where id = my_signoff.id;

  if p_decision = 'approve' then
    perform check_if_approved(sub.id);        -- Approved only when every required partner has approved
  elsif p_decision = 'request_changes' then
    update submissions set status = 'changes_requested' where id = sub.id;
    perform send_notification(sub.submitted_by, 'changes_requested', sub.id,
                              'Changes requested on ' || sub.title || ': ' || p_comment);
  else
    update submissions set status = 'rejected' where id = sub.id;
    perform send_notification(sub.submitted_by, 'rejected', sub.id, 'Rejected: ' || sub.title || ': ' || p_comment);
  end if;

  perform write_audit(sub.firm_id, 'review_' || p_decision, sub.id,
    jsonb_build_object('assigned_as', my_signoff.assigned_as, 'covering_for_id', my_signoff.covering_for_id,
                       'group_note', p_group_note));

  select * into sub from submissions where id = sub.id;
  return jsonb_build_object('submission_id', sub.id, 'status', sub.status,
                            'proposed_name', sub.proposed_name, 'proposed_version', sub.proposed_version);
end $$;

revoke execute on function review_submission from public, anon;
grant execute on function review_submission to authenticated;