-- =====================================================================
-- Migration 09 · Submit a draft or idea (Smart Publish)
-- Data layer: previewName(), submitDraft(), resubmit(), getMySubmissions(), uploadDraftFile()
-- =====================================================================

-- version numbers: 'v8' → major 'v9', minor 'v8.1'
-- The next version after current_version. No current version yet = 'v1'.
create function next_version(current_version text, change text) returns text language plpgsql immutable as $$
declare
  whole_number int;
  point_number int;
begin
  if current_version is null then
    return 'v1';
  end if;
  whole_number := split_part(substr(current_version, 2), '.', 1)::int;               
  point_number := coalesce(nullif(split_part(substr(current_version, 2), '.', 2), ''), '0')::int;
  if change = 'minor' then
    return 'v' || whole_number || '.' || (point_number + 1);                         
  end if;
  return 'v' || (whole_number + 1);                                                  
end $$;

-- A version as one number, so versions can be compared: v8 = 8000, v8.1 = 8001, v9 = 9000
create function version_as_number(version text) returns int language sql immutable as $$
  select split_part(substr(version, 2), '.', 1)::int * 1000
       + coalesce(nullif(split_part(substr(version, 2), '.', 2), ''), '0')::int;
$$;

-- Is this text a version like v8 or v8.1?
create function is_version(version text) returns boolean language sql immutable as $$
  select coalesce(version ~ '^v[0-9]+(\.[0-9]+)?$', false);
$$;

-- the file name, built from the firm's naming template 
-- e.g. '{department}_{category}_{title}_{version}_{period}' → 'HR_ProcessDoc_EmployeeHandbook_v8_2027-01'
create function make_file_name(template text, department_code text, category text, title text,
                               version text, period text)
returns text language plpgsql immutable as $$
declare
  result text := coalesce(template, '{department}_{category}_{title}_{version}_{period}');
begin
  result := replace(result, '{department}', coalesce(department_code, ''));
  result := replace(result, '{category}',   replace(initcap(coalesce(category, '')), ' ', ''));   
  result := replace(result, '{title}',      replace(initcap(coalesce(title, '')), ' ', ''));
  result := replace(result, '{version}',    coalesce(version, ''));
  result := replace(result, '{period}',     coalesce(period, ''));
  result := regexp_replace(result, '[^A-Za-z0-9._-]', '', 'g');    
  result := regexp_replace(result, '_+', '_', 'g');                 
  return trim(both '_' from result);
end $$;

-- previewName(): the "File structure preview" on the submit screen 
-- submit_draft uses the same function, so the preview always matches what gets saved.
create function preview_name(
  p_department_id uuid,
  p_category text,
  p_title text,
  p_period text,
  p_replaces_document_id uuid default null,
  p_change_type text default 'new',
  p_starting_version text default null,
  p_folder_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  dept departments;
  rule publishing_rules;
  old_doc documents;
  change text := coalesce(p_change_type, 'new');
  version text;
begin
  select * into dept from departments where id = p_department_id and firm_id = my_firm_id();
  select * into rule from publishing_rules where firm_id = my_firm_id() and category = p_category;

  if p_replaces_document_id is not null then
    -- a replacement counts up from the document's current version
    select * into old_doc from documents
    where id = p_replaces_document_id and firm_id = my_firm_id() and status = 'published'
      and can_see(auth.uid(), viewing_tag, department_tags);
    if old_doc.id is null then
      raise exception 'The document you are replacing was not found';
    end if;
    if change not in ('minor', 'major') then
      change := 'major';
    end if;
    version := next_version(old_doc.current_version, change);
  else
    -- a new document starts at v1, or at the version the firm already uses (the handbook at v7)
    change := 'new';
    version := coalesce(nullif(p_starting_version, ''), 'v1');
    if not is_version(version) then
      raise exception 'A starting version looks like v1 or v7';
    end if;
  end if;

  return jsonb_build_object(
    'proposed_version', version,
    'proposed_name', make_file_name(rule.naming_template, dept.code, p_category, p_title, version, p_period),
    'change_type', change,
    'replaces', case when old_doc.id is null then null else jsonb_build_object(
                  'id', old_doc.id, 'title', old_doc.title,
                  'current_version', old_doc.current_version, 'current_name', old_doc.current_name) end,
    'department', dept.name,
    'published_folder', (select name from folders where department_id = dept.id and kind = 'published'),
    'filed_under', (select name from folders where id = p_folder_id and department_id = dept.id),
    'default_viewing_tag', rule.default_viewing_tag,
    'required_fields', to_jsonb(coalesce(rule.required_fields, '{}')));
end $$;

-- Sends a notification to everyone who publishes for a department
create function notify_publishers(department uuid, about uuid, message text)
returns void language plpgsql security definer set search_path = public as $$
declare
  person uuid;
begin
  for person in
    select user_id from profiles
    where firm_id = (select firm_id from departments where id = department)
      and can_publish_for(department, user_id)
  loop
    perform send_notification(person, 'ready_to_publish', about, message);
  end loop;
end $$;

-- submitDraft(): Draft → Submitted 
create function submit_draft(
  p_title text,
  p_department_id uuid,
  p_category text,
  p_folder_id uuid,
  p_description text,
  p_period text,
  p_replaces_document_id uuid default null,     
  p_change_type text default 'new',             
  p_change_note text default null,              
  p_starting_version text default null,         
  p_suggested_viewing_tag text default null,
  p_other_department_ids uuid[] default '{}',
  p_owner_id uuid default null,                 
  p_review_date date default null,
  p_approver_note text default null,
  p_custom_tags text[] default '{}',
  p_storage_path text default null,             
  p_file_name text default null,
  p_chosen_partner_ids uuid[] default '{}',     
  p_ai_suggested boolean default false,
  p_source_document_id uuid default null,       
  p_resubmit_of uuid default null)              
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me profiles;
  rule publishing_rules;
  proposal jsonb;
  new_id uuid;
  field text;
  new_status text;
begin
  select * into me from profiles where user_id = auth.uid();
  if me.user_id is null then
    raise exception 'Log in first';
  end if;

  -- 1. the required fields (always asked, even when the naming template leaves them out)
  if coalesce(trim(p_title), '') = '' then raise exception 'Fill in the title'; end if;
  if coalesce(trim(p_description), '') = '' then raise exception 'Fill in the description'; end if;
  if coalesce(trim(p_period), '') = '' then raise exception 'Fill in the period'; end if;
  if not exists (select 1 from departments where id = p_department_id and firm_id = me.firm_id) then
    raise exception 'Pick one of your firm''s departments';
  end if;
  if not exists (select 1 from folders where id = p_folder_id and department_id = p_department_id) then
    raise exception 'Pick a folder inside that department';
  end if;
  select * into rule from publishing_rules where firm_id = me.firm_id and category = p_category;
  if rule.id is null then
    raise exception 'Pick one of your firm''s categories';
  end if;

  -- 2. extra fields this category's publishing rule says are required
  foreach field in array rule.required_fields loop
    if (field = 'review_date' and p_review_date is null)
       or (field = 'owner_id' and p_owner_id is null)
       or (field = 'approver_note' and coalesce(trim(p_approver_note), '') = '')
       or (field = 'change_note' and coalesce(trim(p_change_note), '') = '')
       or (field = 'suggested_viewing_tag' and p_suggested_viewing_tag is null)
       or (field = 'custom_tags' and cardinality(p_custom_tags) = 0)
       or (field = 'other_department_ids' and cardinality(p_other_department_ids) = 0) then
      raise exception '% is required for %', replace(field, '_', ' '), rule.category;
    end if;
  end loop;

  -- 3. a replacement needs a change type and a change note, and stays in the same department
  if p_replaces_document_id is not null then
    if p_change_type not in ('minor', 'major') then
      raise exception 'Choose minor or major for a replacement';
    end if;
    if coalesce(trim(p_change_note), '') = '' then
      raise exception 'Add a one-line change note';
    end if;
    if not exists (select 1 from documents where id = p_replaces_document_id and department_id = p_department_id) then
      raise exception 'A replacement stays in the department of the document it replaces';
    end if;
  end if;

  -- 4. an attached file must be in the submitter's own drafts folder
  if p_storage_path is not null and p_storage_path not like me.firm_id || '/' || me.user_id || '/%' then
    raise exception 'Upload the file with uploadDraftFile() first';
  end if;

  -- 5. the proposed version and name
  proposal := preview_name(p_department_id, p_category, p_title, p_period,
                           p_replaces_document_id, p_change_type, p_starting_version, p_folder_id);

  if p_resubmit_of is null then
    -- 6a. a new submission
    insert into submissions (
      firm_id, document_id, submitted_by, department_id, title, category, folder_id, description, period,
      replaces_document_id, change_type, change_note, proposed_version, proposed_name, suggested_viewing_tag,
      other_department_ids, owner_id, review_date, approver_note, custom_tags, storage_path, file_name, ai_suggested)
    values (
      me.firm_id, p_source_document_id, me.user_id, p_department_id, trim(p_title), p_category, p_folder_id,
      trim(p_description), trim(p_period), p_replaces_document_id, proposal ->> 'change_type', p_change_note,
      proposal ->> 'proposed_version', proposal ->> 'proposed_name',
      coalesce(p_suggested_viewing_tag, rule.default_viewing_tag), p_other_department_ids,
      coalesce(p_owner_id, me.user_id), p_review_date, p_approver_note, p_custom_tags,
      p_storage_path, p_file_name, p_ai_suggested)
    returning id into new_id;
    perform write_audit(me.firm_id, 'submit', new_id,
      jsonb_build_object('change_type', proposal ->> 'change_type', 'version', proposal ->> 'proposed_version'));
  else
    -- 6b. a resubmit after Changes requested: same submission, updated fields, a fresh review
    if not exists (select 1 from submissions
                   where id = p_resubmit_of and submitted_by = me.user_id and status = 'changes_requested') then
      raise exception 'Only your own submissions with Changes requested can be resubmitted';
    end if;
    new_id := p_resubmit_of;
    delete from review_signoffs where submission_id = p_resubmit_of;   -- old decisions stay in "reviews"
    update submissions set
      department_id = p_department_id, title = trim(p_title), category = p_category, folder_id = p_folder_id,
      description = trim(p_description), period = trim(p_period), replaces_document_id = p_replaces_document_id,
      change_type = proposal ->> 'change_type', change_note = p_change_note,
      proposed_version = proposal ->> 'proposed_version', proposed_name = proposal ->> 'proposed_name',
      suggested_viewing_tag = coalesce(p_suggested_viewing_tag, rule.default_viewing_tag),
      other_department_ids = p_other_department_ids, owner_id = coalesce(p_owner_id, me.user_id),
      review_date = p_review_date, approver_note = p_approver_note, custom_tags = p_custom_tags,
      storage_path = coalesce(p_storage_path, storage_path), file_name = coalesce(p_file_name, file_name),
      ai_suggested = p_ai_suggested, status = 'submitted', return_reason = null
    where id = new_id;
    perform write_audit(me.firm_id, 'resubmit', new_id);
  end if;

  -- 7. where this goes next
  if proposal ->> 'change_type' = 'minor' then
    -- a minor update skips partner review and goes straight to the publish queue
    update submissions set status = 'approved' where id = new_id;
    perform notify_publishers(p_department_id, new_id, 'Minor update ready to publish: ' || trim(p_title));
  else
    -- everything else goes to the approvers
    perform route_submission(new_id, p_chosen_partner_ids);
  end if;

  select status into new_status from submissions where id = new_id;
  return jsonb_build_object(
    'submission_id', new_id,
    'status', new_status,
    'needs_approvers', new_status = 'submitted',
    'proposed_version', proposal ->> 'proposed_version',
    'proposed_name', proposal ->> 'proposed_name');
end $$;

-- who can see a submission
-- Am I one of the approvers? (reads review_signoffs directly, so the two tables' rules don't call each other)
create function i_am_assigned(submission uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from review_signoffs where submission_id = submission and partner_id = auth.uid());
$$;

grant select on submissions, review_signoffs, reviews to authenticated;

-- the submitter, the approvers, and the department's Publishers once this is Approved
create policy "see submissions I am part of" on submissions for select to authenticated
using (
  firm_id = my_firm_id()
  and (submitted_by = auth.uid()
       or i_am_assigned(id)
       or (status in ('approved', 'published') and can_publish_for(department_id)))
);
create policy "see sign-offs of submissions I can see" on review_signoffs for select to authenticated
using (firm_id = my_firm_id() and exists (select 1 from submissions s where s.id = submission_id));
create policy "see reviews of submissions I can see" on reviews for select to authenticated
using (firm_id = my_firm_id() and exists (select 1 from submissions s where s.id = submission_id));

-- storage: the "drafts" bucket
create policy "upload my draft files" on storage.objects for insert to authenticated
with check (
  bucket_id = 'drafts'
  and (storage.foldername(name))[1] = my_firm_id()::text
  and (storage.foldername(name))[2] = auth.uid()::text
);
create policy "read draft files I can see" on storage.objects for select to authenticated
using (
  bucket_id = 'drafts'
  and ((storage.foldername(name))[2] = auth.uid()::text
       or exists (select 1 from submissions s where s.storage_path = objects.name))
);

-- who could run these functions
revoke execute on function next_version, version_as_number, is_version, make_file_name, preview_name,
  notify_publishers, submit_draft, i_am_assigned from public, anon;
grant execute on function preview_name, submit_draft, i_am_assigned to authenticated;