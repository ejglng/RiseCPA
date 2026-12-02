-- =====================================================================
-- Migration 12 · Publish, Unpublish, Minor update sent back
-- Data layer: getPublishQueue(), publish() (through the publish Edge Function), unpublish(), sendBackForApproval()
-- =====================================================================

-- check_publish: the publish Edge Function asks this BEFORE it copies the file.
-- Yes only for a Publisher of the department, an Approved submission, and one that has a file.
create function check_publish(p_submission_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  sub submissions;
begin
  select * into sub from submissions where id = p_submission_id;
  if sub.id is null or not can_publish_for(sub.department_id) then
    raise exception 'You do not have the Publisher ability for this department';
  end if;
  if sub.status <> 'approved' then
    raise exception 'Only Approved submissions can be published (this one is %)', replace(sub.status, '_', ' ');
  end if;
  if sub.storage_path is null then
    raise exception 'This submission has no file to publish';
  end if;
  return jsonb_build_object(
    'storage_path', sub.storage_path,
    'file_name', sub.file_name,
    'target_folder', sub.firm_id || '/' || sub.id || '/');
end $$;

-- publish_submission: Approved → Published, all in one go.
create function publish_submission(
  p_submission_id uuid,
  p_viewing_tag text,
  p_department_ids uuid[],
  p_final_name text,
  p_published_path text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sub submissions;
  old_doc documents;
  doc_id uuid;
  final_version text;
  final_name text;
  tags uuid[];
  extension text;
  person uuid;
begin
  -- 1. checks
  perform check_publish(p_submission_id);
  select * into sub from submissions where id = p_submission_id for update;
  if p_viewing_tag not in ('all_staff', 'managers_partners', 'partners_only') then
    raise exception 'Choose a viewing tag';
  end if;
  -- the file must really be in the published bucket (so only the Edge Function can publish)
  if p_published_path not like sub.firm_id || '/' || sub.id || '/%'
     or not exists (select 1 from storage.objects where bucket_id = 'published' and name = p_published_path) then
    raise exception 'Publish through the publish Edge Function so the file is copied first';
  end if;

  -- 2. department tags: the ones chosen (or the submitter's suggestion) plus the home department
  tags := array(select distinct unnest(coalesce(p_department_ids, sub.other_department_ids) || sub.department_id));
  extension := coalesce(substring(sub.file_name from '\.[A-Za-z0-9]+$'), '');

  -- 3. the version is final here. If someone published this document since, count up from theirs.
  final_version := sub.proposed_version;
  if sub.replaces_document_id is not null then
    select * into old_doc from documents where id = sub.replaces_document_id for update;
    if old_doc.status <> 'published' then
      raise exception 'The document this replaces is no longer published';
    end if;
    if version_as_number(final_version) <= version_as_number(old_doc.current_version) then
      final_version := next_version(old_doc.current_version, sub.change_type);
    end if;
  end if;
  final_name := coalesce(nullif(regexp_replace(coalesce(p_final_name, ''), '[^A-Za-z0-9._-]', '', 'g'), ''),
                         replace(sub.proposed_name, sub.proposed_version, final_version));

  -- 4. the document row: update the old one, or create a new one in the Published folder
  if old_doc.id is not null then
    update document_versions set status = 'superseded', superseded_at = now()
    where document_id = old_doc.id and status = 'published';
    update documents set
      title = sub.title, description = sub.description, category = sub.category, period = sub.period,
      viewing_tag = p_viewing_tag, department_tags = tags, custom_tags = sub.custom_tags,
      owner_id = sub.owner_id, review_date = sub.review_date, filed_under_folder_id = sub.folder_id,
      current_version = final_version, current_name = final_name, last_published_at = now()
    where id = old_doc.id;
    doc_id := old_doc.id;
  else
    insert into documents (firm_id, folder_id, department_id, filed_under_folder_id, title, description,
                           category, period, status, viewing_tag, department_tags, custom_tags, owner_id,
                           review_date, current_version, current_name, first_published_at, last_published_at, created_by)
    values (sub.firm_id,
            (select id from folders where department_id = sub.department_id and kind = 'published'),
            sub.department_id, sub.folder_id, sub.title, sub.description, sub.category, sub.period, 'published',
            p_viewing_tag, tags, sub.custom_tags, sub.owner_id, sub.review_date, final_version, final_name,
            now(), now(), sub.submitted_by)
    returning id into doc_id;
  end if;

  -- 5. the new version row, with who approved and who published
  insert into document_versions (firm_id, document_id, version, status, file_name, storage_bucket, storage_path,
                                 change_type, change_note, submission_id, approved_by, approved_at, group_note,
                                 published_by, published_at)
  values (sub.firm_id, doc_id, final_version, 'published', final_name || extension, 'published', p_published_path,
          sub.change_type, coalesce(sub.change_note, 'First version'), sub.id,
          array(select partner_id from review_signoffs where submission_id = sub.id and decision = 'approve'),
          (select max(signed_at) from review_signoffs where submission_id = sub.id),
          (select string_agg(group_note, '; ') from reviews where submission_id = sub.id),
          auth.uid(), now());

  update submissions
  set status = 'published', published_document_id = doc_id, proposed_version = final_version, proposed_name = final_name
  where id = sub.id;

  -- 6. What's New, and a notice for everyone who can see this (and always the submitter)
  insert into announcements (firm_id, document_id, version, change_note)
  values (sub.firm_id, doc_id, final_version, coalesce(sub.change_note, 'New document: ' || sub.title));
  for person in
    select user_id from profiles
    where firm_id = sub.firm_id and user_id <> auth.uid()
      and (user_id = sub.submitted_by or can_see(user_id, p_viewing_tag, tags))
  loop
    perform send_notification(person, 'published', doc_id, 'Published: ' || sub.title || ' ' || final_version);
  end loop;

  perform write_audit(sub.firm_id, 'publish', doc_id,
    jsonb_build_object('submission_id', sub.id, 'version', final_version, 'viewing_tag', p_viewing_tag));
  return jsonb_build_object('document_id', doc_id, 'version', final_version, 'name', final_name);
end $$;

-- unpublish_document: Published → Unpublished or Archived (kept in history)
create function unpublish_document(p_document_id uuid, p_mode text default 'unpublished', p_reason text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  doc documents;
begin
  select * into doc from documents where id = p_document_id;
  if doc.id is null or not can_publish_for(doc.department_id) then
    raise exception 'You do not have the Publisher ability for this department';
  end if;
  if doc.status <> 'published' then
    raise exception 'This document is not published';
  end if;
  if p_mode not in ('unpublished', 'archived') then
    raise exception 'Mode is unpublished or archived';
  end if;
  update documents set status = p_mode where id = doc.id;
  perform write_audit(doc.firm_id, p_mode, doc.id, jsonb_build_object('reason', p_reason));
  return jsonb_build_object('document_id', doc.id, 'status', p_mode);
end $$;

-- return_for_approval: the Publisher says "this minor update is not really minor".
-- This becomes a major change (v8.1 → v9) and goes to its approvers like any other submission.
create function return_for_approval(p_submission_id uuid, p_reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  sub submissions;
  new_version text;
begin
  select * into sub from submissions where id = p_submission_id;
  if sub.id is null or not can_publish_for(sub.department_id) then
    raise exception 'You do not have the Publisher ability for this department';
  end if;
  if sub.status <> 'approved' or sub.change_type <> 'minor' then
    raise exception 'Only a minor update waiting in the publish queue can be sent back';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'Give the submitter a reason';
  end if;

  new_version := next_version((select current_version from documents where id = sub.replaces_document_id), 'major');
  update submissions
  set change_type = 'major',
      proposed_name = replace(proposed_name, proposed_version, new_version),
      proposed_version = new_version,
      status = 'submitted',
      return_reason = trim(p_reason)
  where id = sub.id;

  perform send_notification(sub.submitted_by, 'sent_back', sub.id,
    sub.title || ' needs partner approval (now a major change, ' || new_version || '): ' || trim(p_reason));
  perform write_audit(sub.firm_id, 'return_for_approval', sub.id,
    jsonb_build_object('reason', trim(p_reason), 'version', new_version));
  -- route it like any other submission, and tell the screen the new version
  return route_submission(sub.id) || jsonb_build_object('proposed_version', new_version);
end $$;

revoke execute on function check_publish, publish_submission, unpublish_document, return_for_approval from public, anon;
grant execute on function check_publish, publish_submission, unpublish_document, return_for_approval to authenticated;