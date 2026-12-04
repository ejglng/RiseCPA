-- =====================================================================
-- Migration 06 · Load session, Partner account setup, Onboarding
-- Data layer: getMyProfile(), getAvailablePartners(), setSecondaryPartner(), markOnboarded()
-- =====================================================================

-- Can this person use this folder?  what = 'view', 'upload' or 'publish'
-- Looks through the folder's access rules for one that matches the person.
create function can_use_folder(folder uuid, what text, person uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from access_rules r
    join folders f  on f.id = r.folder_id
    join profiles p on p.user_id = person and p.firm_id = f.firm_id
    where r.folder_id = folder
      -- the rule gives the right permission and is about this user
      and ((what = 'view' and r.can_view) or (what = 'upload' and r.can_upload) or (what = 'publish' and r.can_publish))
      and (r.subject = 'all'
           or (r.subject = 'user' and r.subject_value = person::text)
           or (r.subject = 'role' and r.subject_value = p.role and p.department_id = f.department_id))
  );
$$;

-- Can this person publish for this department? (the Publisher ability)
-- yes if they are a Manager or Partner with can_publish on the department's Published folder, or if they are the department's default publisher and nobody has can_publish there.
create function can_publish_for(department uuid, person uuid default auth.uid())
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  published_folder uuid;
  their_role text;
  default_publisher uuid;
begin
  select role into their_role from profiles where user_id = person;
  if their_role not in ('manager', 'partner') then
    return false;
  end if;

  select id into published_folder from folders where department_id = department and kind = 'published';
  if can_use_folder(published_folder, 'publish', person) then
    return true;
  end if;

  select default_publisher_id into default_publisher from departments where id = department;
  if default_publisher = person then
    -- only when nobody in the firm holds can_publish on this folder
    return not exists (
      select 1 from profiles p
      where p.firm_id = (select firm_id from departments where id = department)
        and p.role in ('manager', 'partner')
        and can_use_folder(published_folder, 'publish', p.user_id));
  end if;
  return false;
end $$;

-- getMyProfile(): everything the app needs to know after log in
-- Returns null when the person is not in a firm yet (show join / create firm).
create function get_my_session() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  me profiles;
  my_firm firms;
  my_department departments;
begin
  select * into me from profiles where user_id = auth.uid();
  if me.user_id is null then
    return null;
  end if;
  select * into my_firm from firms where id = me.firm_id;
  select * into my_department from departments where id = me.department_id;

  return jsonb_build_object(
    'user_id', me.user_id,
    'full_name', me.full_name,
    'email', me.email,
    'role', me.role,
    'viewing_level', me.viewing_level,
    'is_admin', me.is_admin,
    'is_away', me.is_away,
    'secondary_partner_id', me.secondary_partner_id,
    'department', case when my_department.id is null then null else
                    jsonb_build_object('id', my_department.id, 'code', my_department.code, 'name', my_department.name) end,
    'firm', jsonb_build_object(
              'id', my_firm.id, 'name', my_firm.name, 'ai_enabled', my_firm.ai_enabled,
              'invite_code', case when me.is_admin then my_firm.invite_code end),   -- Admins only
    -- the departments this person publishes for (empty = no Publisher ability)
    'publisher_department_ids', coalesce(
              (select jsonb_agg(id) from departments where firm_id = me.firm_id and can_publish_for(id, me.user_id)),
              '[]'::jsonb),
    -- which first-login screens to show
    'needs_partner_setup', me.role = 'partner' and me.partner_setup_at is null,
    'needs_onboarding', me.onboarded_at is null
  );
end $$;

revoke execute on function can_use_folder, can_publish_for, get_my_session from public, anon;
grant execute on function can_use_folder, can_publish_for, get_my_session to authenticated;

-- people edit a few columns of their own row
-- full_name (Settings), secondary_partner_id + partner_setup_at (Partner setup), onboarded_at (the tour).
-- The check_profile_change trigger from migration 05 still checks secondary partners.
grant update (full_name, secondary_partner_id, partner_setup_at, onboarded_at) on profiles to authenticated;
create policy "edit my own profile" on profiles for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());