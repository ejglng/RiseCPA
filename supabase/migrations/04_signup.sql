-- =====================================================================
-- Migration 04 · Log In / Sign Up / New Firm
-- Data layer: joinFirm(), createFirm()
-- =====================================================================

-- "Who am I?" functions
-- Almost every rule from here on asks one of these questions about the logged-in person.
-- auth.uid() is the id of whoever sent the request (Supabase reads this from their login token).
-- "security definer" lets them read profiles even though profiles has its own rules.

create function my_firm_id() returns uuid
language sql stable security definer set search_path = public as $$
  select firm_id from profiles where user_id = auth.uid();
$$;

create function my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from profiles where user_id = auth.uid();
$$;

create function my_level() returns int
language sql stable security definer set search_path = public as $$
  select viewing_level from profiles where user_id = auth.uid();
$$;

create function my_department_id() returns uuid
language sql stable security definer set search_path = public as $$
  select department_id from profiles where user_id = auth.uid();
$$;

create function i_am_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where user_id = auth.uid()), false);
$$;

-- two small functions every workflow function uses

-- Writes one row to the audit log ("who did what to what")
create function write_audit(firm uuid, what text, target uuid, extra jsonb default '{}')
returns void language sql security definer set search_path = public as $$
  insert into audit_log (firm_id, actor_id, action, target_id, details)
  values (firm, auth.uid(), what, target, extra);
$$;

-- Sends one in-app notification
create function send_notification(to_user uuid, kind text, about uuid, message text)
returns void language sql security definer set search_path = public as $$
  insert into notifications (firm_id, user_id, type, ref_id, message)
  select firm_id, user_id, kind, about, message from profiles where user_id = to_user;
$$;

-- createFirm(): "No invite code → set up a new firm"
create function create_firm(p_firm_name text, p_full_name text,
                            p_role text default 'partner')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  new_firm firms;
begin
  if auth.uid() is null then
    raise exception 'Log in first';
  end if;
  if exists (select 1 from profiles where user_id = auth.uid()) then
    raise exception 'This account already belongs to a firm';
  end if;
  if p_role not in ('manager', 'partner') then
    raise exception 'The person setting up a firm must be a Manager or Partner';
  end if;

  insert into firms (name) values (trim(p_firm_name)) returning * into new_firm;

  -- the person who creates the firm gets the Admin ability
  insert into profiles (user_id, firm_id, full_name, email, role, is_admin)
  select auth.uid(), new_firm.id, trim(p_full_name), email, p_role, true
  from auth.users where id = auth.uid();

  perform write_audit(new_firm.id, 'create_firm', new_firm.id);
  return jsonb_build_object('firm_id', new_firm.id, 'invite_code', new_firm.invite_code);
end $$;

-- joinFirm(): "Have an invite code → join as Employee"
create function join_firm(p_invite_code text, p_full_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  the_firm firms;
begin
  if auth.uid() is null then
    raise exception 'Log in first';
  end if;
  if exists (select 1 from profiles where user_id = auth.uid()) then
    raise exception 'This account already belongs to a firm';
  end if;

  select * into the_firm from firms where invite_code = upper(trim(p_invite_code));
  if the_firm.id is null then
    raise exception 'That invite code does not match any firm';
  end if;

  -- everyone who joins starts as an Employee; an Admin changes it later
  insert into profiles (user_id, firm_id, full_name, email, role)
  select auth.uid(), the_firm.id, trim(p_full_name), email, 'employee'
  from auth.users where id = auth.uid();

  perform write_audit(the_firm.id, 'join_firm', auth.uid());
  return jsonb_build_object('firm_id', the_firm.id, 'firm_name', the_firm.name);
end $$;

-- who may run these functions
-- The app may call create_firm and join_firm. The helpers above are used by rules,
-- so logged-in people need them too. write_audit and send_notification are internal only.
revoke execute on function create_firm, join_firm, my_firm_id, my_role, my_level, my_department_id,
  i_am_admin, write_audit, send_notification from public, anon;
grant execute on function create_firm, join_firm, my_firm_id, my_role, my_level, my_department_id,
  i_am_admin to authenticated;
revoke execute on function write_audit, send_notification from authenticated;

-- read rules
-- firms: you see your own firm. Every column except invite_code (Admins get it from getMyProfile()).
grant select (id, name, ai_enabled, created_at) on firms to authenticated;
create policy "read my firm" on firms for select to authenticated
  using (id = my_firm_id());

-- profiles: you see the people in your firm
grant select on profiles to authenticated;
create policy "read people in my firm" on profiles for select to authenticated
  using (firm_id = my_firm_id());