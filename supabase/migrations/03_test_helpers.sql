-- =====================================================================
-- Migration 03 · Test helpers (used only by the tests in supabase)
-- =====================================================================

create schema tests;
grant usage on schema tests to authenticated;

create function tests.cleanup() returns void language plpgsql as $$
begin
  reset role;
  delete from firms where name = 'Relay Test Firm';
  delete from auth.users where email like '%@test.relay';
end $$;

create function tests.create_test_firm() returns void language plpgsql as $$
declare
  firm uuid;
  acc uuid;
  hr uuid;
  ops uuid;
  person record;
begin
  perform tests.cleanup();
  insert into firms (name) values ('Relay Test Firm') returning id into firm;

  for person in
    select * from (values
      ('employee',    'Employee',    'employee', false),
      ('employee_hr', 'Employee HR', 'employee', false),
      ('manager',     'Manager',     'manager',  false),
      ('lead',        'Lead',        'partner',  false),
      ('second',      'Second',      'partner',  false),
      ('publisher',   'Publisher',   'partner',  false),
      ('admin',       'Admin',       'partner',  true)
    ) as t (login, full_name, role, is_admin)
  loop
    insert into auth.users (id, email, aud, role, instance_id)
    values (gen_random_uuid(), person.login || '@test.relay', 'authenticated', 'authenticated',
            '00000000-0000-0000-0000-000000000000');
    insert into profiles (user_id, firm_id, full_name, email, role, is_admin)
    select id, firm, person.full_name, email, person.role, person.is_admin
    from auth.users where email = person.login || '@test.relay';
  end loop;

  insert into departments (firm_id, code, name, lead_partner_id, default_publisher_id) values
    (firm, 'ACC', 'Accounting',      tests.user_id('lead'),      tests.user_id('publisher')),
    (firm, 'HR',  'Human Resources', tests.user_id('second'),    tests.user_id('publisher')),
    (firm, 'OPS', 'Operations',      tests.user_id('publisher'), tests.user_id('publisher'));
  select id into acc from departments where firm_id = firm and code = 'ACC';
  select id into hr  from departments where firm_id = firm and code = 'HR';
  select id into ops from departments where firm_id = firm and code = 'OPS';

  update profiles set department_id = acc where user_id in (tests.user_id('employee'), tests.user_id('manager'), tests.user_id('lead'));
  update profiles set department_id = hr  where user_id in (tests.user_id('employee_hr'), tests.user_id('second'), tests.user_id('admin'));
  update profiles set department_id = ops where user_id = tests.user_id('publisher');
  update profiles set secondary_partner_id = tests.user_id('second'), partner_setup_at = now()
  where user_id = tests.user_id('lead');

  insert into folders (firm_id, department_id, name, kind)
  select firm, d.id, f.name, f.kind
  from departments d
  cross join (values ('Budget', 'working'), ('Templates', 'working'), ('Published Documents', 'published')) as f (name, kind)
  where d.firm_id = firm;

  insert into access_rules (firm_id, folder_id, subject, subject_value, can_view, can_upload)
  select firm, f.id, 'role', r.role, true, true
  from folders f
  cross join (values ('employee'), ('manager'), ('partner')) as r (role)
  where f.firm_id = firm and f.kind = 'working';

  insert into publishing_rules (firm_id, category, approvers_needed, default_viewing_tag) values
    (firm, 'Process Doc',  1, 'all_staff'),
    (firm, 'Policy',       2, 'all_staff'),
    (firm, 'Partner Memo', 1, 'partners_only');

  perform tests.add_published_document(firm, acc, 'Month-End Close',   'Process Doc',  'all_staff',         array[acc],     'v3');
  perform tests.add_published_document(firm, hr,  'Employee Handbook', 'Policy',       'all_staff',         array[hr],      'v7');
  perform tests.add_published_document(firm, acc, 'Manager Pay Bands', 'Policy',       'managers_partners', array[acc],     'v1');
  perform tests.add_published_document(firm, acc, 'Partner Draws',     'Partner Memo', 'partners_only',     array[acc],     'v1');
  perform tests.add_published_document(firm, acc, 'Fax Cover Sheet',   'Process Doc',  'all_staff',         array[acc, hr], 'v2');
end $$;

create function tests.add_published_document(firm uuid, dept uuid, doc_title text, doc_category text,
                                             tag text, tags uuid[], version text)
returns void language plpgsql as $$
declare
  doc uuid;
  published_folder uuid;
begin
  select id into published_folder from folders where department_id = dept and kind = 'published';
  insert into documents (firm_id, folder_id, department_id, title, description, category, period, status,
                         viewing_tag, department_tags, current_version, current_name,
                         first_published_at, last_published_at)
  values (firm, published_folder, dept, doc_title, 'Test copy of ' || doc_title, doc_category, '2026',
          'published', tag, tags, version, replace(doc_title, ' ', '') || '_' || version, now(), now())
  returning id into doc;

  if version <> 'v1' then
    insert into document_versions (firm_id, document_id, version, status, file_name, storage_path, superseded_at)
    values (firm, doc, 'v1', 'superseded', 'old.txt', firm || '/test/' || doc || '/v1.txt', now());
  end if;
  insert into document_versions (firm_id, document_id, version, status, file_name, storage_path, published_at)
  values (firm, doc, version, 'published', 'current.txt', firm || '/test/' || doc || '/' || version || '.txt', now());
end $$;

create function tests.user_id(login text) returns uuid language sql security definer as $$
  select id from auth.users where email = login || '@test.relay';
$$;

create function tests.login_as(login text) returns void language plpgsql as $$
declare
  person uuid;
begin
  reset role;                                   
  person := tests.user_id(login);
  if person is null then
    raise exception 'No test person called %', login;
  end if;
  perform set_config('request.jwt.claims', json_build_object('sub', person, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;

create function tests.logout() returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '', true);
end $$;

create function tests.expect_error(sql_to_run text, expected_message text) returns void language plpgsql as $$
declare
  it_failed boolean := false;
  error_message text;
begin
  begin
    execute sql_to_run;
  exception when others then
    it_failed := true;
    error_message := sqlerrm;
  end;
  if not it_failed then
    raise exception 'Expected an error containing "%", but this worked: %', expected_message, sql_to_run;
  end if;
  if error_message not ilike '%' || expected_message || '%' then
    raise exception 'Expected an error containing "%", but got: %', expected_message, error_message;
  end if;
end $$;

grant execute on function tests.login_as(text), tests.logout(), tests.expect_error(text, text),
tests.user_id(text), tests.cleanup() to authenticated;