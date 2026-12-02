-- =====================================================================
-- Migration 07 · Home, Find/View, Document Update Record
-- Data layer: searchDocuments(), getWhatsNew(), getNotifications(), markNotificationRead(), getDocument(), getFileLink(), getVersionHistory()
-- =====================================================================

-- A viewing tag as a number, to compare with profiles.viewing_level
create function tag_level(tag text) returns int language sql immutable as $$
  select case tag when 'partners_only' then 3 when 'managers_partners' then 2 else 1 end;
$$;

-- Can this person see a published document with this viewing tag and these department tags?
-- 1. their level must be at least the tag's level, and
-- 2. they are a Partner (Partners see every department), or their department is in the tags.
create function can_see(person uuid, tag text, department_tags uuid[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles
    where user_id = person
      and viewing_level >= tag_level(tag)
      and (role = 'partner' or department_id = any (department_tags))
  );
$$;

revoke execute on function tag_level, can_see from public, anon;
grant execute on function tag_level, can_see to authenticated;

-- documents
grant select on documents to authenticated;
create policy "see the documents I am allowed to" on documents for select to authenticated
using (
  firm_id = my_firm_id()
  and (
    -- published documents: the level + department check above
    (status = 'published' and can_see(auth.uid(), viewing_tag, department_tags))
    -- drafts in working folders: people who can view that folder
    or (status = 'draft' and can_use_folder(folder_id, 'view'))
    -- unpublished / archived documents: the department's Publishers
    or (status in ('unpublished', 'archived') and can_publish_for(department_id))
  )
);

-- versions: everyone sees the current one, Managers and Partners also the old ones
grant select on document_versions to authenticated;
create policy "see versions of documents I can see" on document_versions for select to authenticated
using (
  firm_id = my_firm_id()
  -- this sub-query only finds the document if the documents rule above lets me see this
  and exists (select 1 from documents d where d.id = document_id)
  and (status in ('published', 'draft') or my_level() >= 2)
);

-- What's New
grant select on announcements to authenticated;
create policy "see announcements for documents I can see" on announcements for select to authenticated
using (
  firm_id = my_firm_id()
  and exists (select 1 from documents d where d.id = document_id and d.status = 'published')
);

-- notifications: your own; the only change allowed is marking them read 
grant select on notifications to authenticated;
grant update (read_at) on notifications to authenticated;
create policy "see my notifications" on notifications for select to authenticated
  using (user_id = auth.uid());
create policy "mark my notifications read" on notifications for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- file storage: three private buckets 
insert into storage.buckets (id, name, public) values
  ('working', 'working', false),   -- files in working folders
  ('drafts', 'drafts', false),   -- files attached to submissions
  ('published', 'published', false)    -- published files (only the publish Edge Function writes here)
on conflict (id) do nothing;

-- A published file can be downloaded only by people who can see its version row.
-- There is no upload rule for this bucket on purpose: the browser can never write to this.
create policy "download published files I can see" on storage.objects for select to authenticated
using (
  bucket_id = 'published'
  and exists (select 1 from document_versions v
              where v.storage_bucket = 'published' and v.storage_path = objects.name)
);