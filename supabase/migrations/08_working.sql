-- =====================================================================
-- Migration 08 · Working folders
-- Data layer: getWorkingFolders(), listWorkingFiles(), uploadWorkingFile()
-- =====================================================================

-- documents and document_versions get firm_id automatically too
alter table documents         alter column firm_id set default my_firm_id();
alter table document_versions alter column firm_id set default my_firm_id();

-- A working draft is two rows: a document (status 'draft') and a version that points at the file.
-- People may add them only in a working folder they can upload to.
-- "status" is not in the list of columns, so a draft can never be inserted as published.
grant insert (folder_id, department_id, title, description, category, period, custom_tags) on documents to authenticated;
create policy "add a draft to a working folder" on documents for insert to authenticated
with check (
  firm_id = my_firm_id()
  and status = 'draft'
  and can_use_folder(folder_id, 'upload')
  and exists (select 1 from folders f
              where f.id = folder_id and f.kind = 'working' and f.department_id = documents.department_id)
);

grant insert (document_id, file_name, storage_bucket, storage_path) on document_versions to authenticated;
create policy "attach a file to my draft" on document_versions for insert to authenticated
with check (
  firm_id = my_firm_id()
  and status = 'draft'
  and storage_bucket = 'working'
  and exists (select 1 from documents d
              where d.id = document_id and d.status = 'draft' and can_use_folder(d.folder_id, 'upload'))
);

-- The folder id inside a working file's path (null if the path doesn't look right)
create function folder_id_from_path(path text) returns uuid language plpgsql immutable as $$
begin
  return (storage.foldername(path))[2]::uuid;
exception when others then
  return null;
end $$;

-- Storage rules for the "working" bucket: the same view / upload check as the folder itself
create policy "read working files" on storage.objects for select to authenticated
using (
  bucket_id = 'working'
  and (storage.foldername(name))[1] = my_firm_id()::text
  and can_use_folder(folder_id_from_path(name), 'view')
);
create policy "upload working files" on storage.objects for insert to authenticated
with check (
  bucket_id = 'working'
  and (storage.foldername(name))[1] = my_firm_id()::text
  and can_use_folder(folder_id_from_path(name), 'upload')
);

-- getWorkingFolders(): the working folders I can open (access_rules are Admin-only, so the database works out the list)
create function get_working_folders()
returns table (id uuid, name text, department_id uuid, department_name text, department_code text, can_upload boolean)
language sql stable security definer set search_path = public as $$
  select f.id, f.name, d.id, d.name, d.code, can_use_folder(f.id, 'upload')
  from folders f
  join departments d on d.id = f.department_id
  where f.firm_id = my_firm_id()
    and f.kind = 'working'
    and can_use_folder(f.id, 'view')
  order by d.name, f.name;
$$;

revoke execute on function folder_id_from_path, get_working_folders from public, anon;
grant execute on function folder_id_from_path, get_working_folders to authenticated;