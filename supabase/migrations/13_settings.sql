-- =====================================================================
-- Migration 13 · Settings (Away, Smart Publish switch) and Log out
-- Data layer: updateProfile(), setAiEnabled(), setAway(), signOut()
-- =====================================================================

-- set_away: a Partner turns Away on or off.
-- On: their reviews that are still waiting move along the route (secondary partner, or the submitter chooses).
-- Off: new reviews come to them again. Reviews that already moved stay where they are,
-- but submissions that were waiting because every partner was away get routed again.
create function set_away(p_is_away boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  me profiles;
  sub_id uuid;
  moved int := 0;
begin
  select * into me from profiles where user_id = auth.uid();
  if me.user_id is null or me.role <> 'partner' then
    raise exception 'Only Partners have an Away switch';
  end if;

  update profiles set is_away = p_is_away where user_id = me.user_id;
  perform write_audit(me.firm_id, case when p_is_away then 'away_on' else 'away_off' end, me.user_id);

  if p_is_away then
    for sub_id in
      select s.submission_id from review_signoffs s
      join submissions on submissions.id = s.submission_id
      where s.partner_id = me.user_id and s.signed_at is null
        and submissions.status in ('submitted', 'under_review')
    loop
      delete from review_signoffs where submission_id = sub_id and partner_id = me.user_id;  
      perform route_submission(sub_id);                                                       
      moved := moved + 1;
    end loop;
  else
    for sub_id in
      select id from submissions where firm_id = me.firm_id and status = 'submitted'
        and change_type <> 'minor'
    loop
      perform route_submission(sub_id);
    end loop;
  end if;

  return jsonb_build_object('is_away', p_is_away, 'reviews_moved', moved);
end $$;

-- log_sign_out: one audit row, just before Supabase cancels the login token
create function log_sign_out() returns void
language sql security definer set search_path = public as $$
  select write_audit(my_firm_id(), 'sign_out', auth.uid());
$$;

revoke execute on function set_away, log_sign_out from public, anon;
grant execute on function set_away, log_sign_out to authenticated;

-- Smart Publish switch: Admins change firms.ai_enabled
grant update (ai_enabled) on firms to authenticated;

-- write the switch to the audit log
create function audit_ai_switch() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.ai_enabled is distinct from old.ai_enabled then
    perform write_audit(new.id, case when new.ai_enabled then 'ai_on' else 'ai_off' end, new.id);
  end if;
  return new;
end $$;
create trigger audit_ai_switch after update on firms
  for each row execute function audit_ai_switch();