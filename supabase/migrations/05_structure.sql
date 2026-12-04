-- =====================================================================
-- Migration 05 · Structure Builder / Admin Setup
-- Data layer: getFirmSetup(), saveDepartments(), saveFolderTemplate(), saveAccessRules(), savePublishingRules(), updatePerson()
-- =====================================================================

-- firm_id fills itself in, so the screens never have to send this
alter table departments      alter column firm_id set default my_firm_id();
alter table folders          alter column firm_id set default my_firm_id();
alter table access_rules     alter column firm_id set default my_firm_id();
alter table publishing_rules alter column firm_id set default my_firm_id();

grant select, insert, update, delete on departments, folders, access_rules, publishing_rules to authenticated;

-- departments, folders and publishing rules: everyone in the firm reads them (the submit form needs them)
create policy "read departments" on departments for select to authenticated
  using (firm_id = my_firm_id());
create policy "read folders" on folders for select to authenticated
  using (firm_id = my_firm_id());
create policy "read publishing rules" on publishing_rules for select to authenticated
  using (firm_id = my_firm_id());

-- only Admins add, change or delete them. Access rules are Admin-only to read too.
create policy "admins change departments" on departments for all to authenticated
  using (firm_id = my_firm_id() and i_am_admin())
  with check (firm_id = my_firm_id() and i_am_admin());
create policy "admins change folders" on folders for all to authenticated
  using (firm_id = my_firm_id() and i_am_admin())
  with check (firm_id = my_firm_id() and i_am_admin());
create policy "admins change publishing rules" on publishing_rules for all to authenticated
  using (firm_id = my_firm_id() and i_am_admin())
  with check (firm_id = my_firm_id() and i_am_admin());
create policy "admins manage access rules" on access_rules for all to authenticated
  using (firm_id = my_firm_id() and i_am_admin())
  with check (firm_id = my_firm_id() and i_am_admin());

-- A lead partner must be a Partner, and a default publisher a Manager or Partner, in the same firm
create function check_department() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.lead_partner_id is not null and not exists (
      select 1 from profiles
      where user_id = new.lead_partner_id and firm_id = new.firm_id and role = 'partner') then
    raise exception 'The lead partner must be a Partner in this firm';
  end if;
  if new.default_publisher_id is not null and not exists (
      select 1 from profiles
      where user_id = new.default_publisher_id and firm_id = new.firm_id and role in ('manager', 'partner')) then
    raise exception 'The default publisher must be a Manager or Partner in this firm';
  end if;
  return new;
end $$;
create trigger check_department before insert or update on departments
  for each row execute function check_department();

-- people
-- Admins change anyone's name, role, department and Admin ability.
-- "grant update (columns)" means only these columns can be changed from the browser.
grant update (full_name, role, department_id, is_admin) on profiles to authenticated;
create policy "admins edit people" on profiles for update to authenticated
  using (firm_id = my_firm_id() and i_am_admin())
  with check (firm_id = my_firm_id());

-- Admins change the firm's name
grant update (name) on firms to authenticated;
create policy "admins edit the firm" on firms for update to authenticated
  using (id = my_firm_id() and i_am_admin())
  with check (id = my_firm_id());

-- Safety net for profile changes
create function check_profile_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- changes made by the seed script or by database functions with no logged-in person are trusted
  if auth.uid() is null then
    return new;
  end if;

  -- role, department and Admin: Admins only
  if (new.role is distinct from old.role
      or new.department_id is distinct from old.department_id
      or new.is_admin is distinct from old.is_admin) then
    if not i_am_admin() then
      raise exception 'Only an Admin can change role, department or the Admin ability';
    end if;
    perform write_audit(new.firm_id, 'edit_person', new.user_id,
      jsonb_build_object('role', new.role, 'department_id', new.department_id, 'is_admin', new.is_admin));
  end if;

  -- the firm must always keep at least one Admin
  if old.is_admin and not new.is_admin
     and not exists (select 1 from profiles where firm_id = old.firm_id and is_admin and user_id <> old.user_id) then
    raise exception 'This is the last Admin: give someone else the Admin ability first';
  end if;

  -- secondary partner: a Partner picks their own, and it must be another Partner in the firm
  if new.secondary_partner_id is distinct from old.secondary_partner_id then
    if new.user_id <> auth.uid() then
      raise exception 'Partners choose their own secondary partner';
    end if;
    if new.role <> 'partner' then
      raise exception 'Only Partners have a secondary partner';
    end if;
    if new.secondary_partner_id = new.user_id then
      raise exception 'You cannot be your own secondary partner';
    end if;
    if new.secondary_partner_id is not null and not exists (
        select 1 from profiles
        where user_id = new.secondary_partner_id and firm_id = new.firm_id and role = 'partner') then
      raise exception 'The secondary partner must be another Partner in your firm';
    end if;
    perform write_audit(new.firm_id, 'set_secondary_partner', new.user_id,
      jsonb_build_object('secondary_partner_id', new.secondary_partner_id));
  end if;

  return new;
end $$;
create trigger check_profile_change before update on profiles
  for each row execute function check_profile_change();