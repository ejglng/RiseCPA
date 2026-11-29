-- =====================================================================
-- Migration 02 · All Tables
-- =====================================================================

-- ---------- PEOPLE, FIRM ----------

create table firms (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  invite_code text not null unique default upper(substr(md5(random()::text), 1, 8)),
  ai_enabled  boolean not null default true,               
  created_at  timestamptz not null default now()
);

create table profiles (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  firm_id       uuid not null references firms (id) on delete cascade,
  full_name     text not null default '',
  email         text,
  role          text not null default 'employee',          
  department_id uuid,                                       
  viewing_level int generated always as (
                  case role when 'partner' then 3 when 'manager' then 2 else 1 end) stored,
  is_admin      boolean not null default false,             
  onboarded_at  timestamptz,                                
  is_away       boolean not null default false,             
  secondary_partner_id uuid references profiles (user_id) on delete set null,   
  partner_setup_at     timestamptz,                         
  created_at    timestamptz not null default now(),
  check (role in ('employee', 'manager', 'partner'))
);

create table departments (
  id                   uuid primary key default gen_random_uuid(),
  firm_id              uuid not null references firms (id) on delete cascade,
  code                 text not null,                       
  name                 text not null,
  lead_partner_id      uuid references profiles (user_id) on delete set null,
  default_publisher_id uuid references profiles (user_id) on delete set null,
  unique (firm_id, code)
);

alter table profiles
  add foreign key (department_id) references departments (id) on delete set null;

-- STRUCTURE, RULES

create table folders (
  id            uuid primary key default gen_random_uuid(),
  firm_id       uuid not null references firms (id) on delete cascade,
  department_id uuid not null references departments (id) on delete cascade,
  name          text not null,
  kind          text not null default 'working',            -- 'working' or 'published'
  unique (department_id, name)
);

create unique index one_published_folder_per_department on folders (department_id) where kind = 'published';

create table access_rules (
  id            uuid primary key default gen_random_uuid(),
  firm_id       uuid not null references firms (id) on delete cascade,
  folder_id     uuid not null references folders (id) on delete cascade,
  subject       text not null,
  subject_value text,
  can_view      boolean not null default true,
  can_upload    boolean not null default false,
  can_publish   boolean not null default false              
);

create table publishing_rules (
  id                  uuid primary key default gen_random_uuid(),
  firm_id             uuid not null references firms (id) on delete cascade,
  category            text not null,                        
  naming_template     text not null default '{department}_{category}_{title}_{version}_{period}',
  required_fields     text[] not null default '{}',         
  approvers_needed    int not null default 1,               
  named_approver_ids  uuid[] not null default '{}',         
  default_viewing_tag text not null default 'all_staff',    
  unique (firm_id, category)
);

-- DOCUMENTS, WORKFLOW 

create table documents (
  id                    uuid primary key default gen_random_uuid(),
  firm_id               uuid not null references firms (id) on delete cascade,
  folder_id             uuid not null references folders (id),   
  department_id         uuid not null references departments (id),
  filed_under_folder_id uuid references folders (id),            
  title                 text not null,
  description           text not null default '',
  category              text,
  period                text,
  status                text not null default 'draft',     
  viewing_tag           text not null default 'all_staff',
  department_tags       uuid[] not null default '{}',      
  custom_tags           text[] not null default '{}',
  owner_id              uuid references profiles (user_id) on delete set null,
  review_date           date,
  current_version       text,                              
  current_name          text,                              
  first_published_at    timestamptz,
  last_published_at     timestamptz,
  created_by            uuid references profiles (user_id) on delete set null default auth.uid(),
  created_at            timestamptz not null default now(),
  search                tsvector                           
);
create index documents_search_index on documents using gin (search);

create table document_versions (
  id             uuid primary key default gen_random_uuid(),
  firm_id        uuid not null references firms (id) on delete cascade,
  document_id    uuid not null references documents (id) on delete cascade,
  version        text,                                     
  status         text not null default 'draft',            
  file_name      text,
  storage_bucket text not null default 'published',        
  storage_path   text,
  change_type    text,                                     
  change_note    text,
  submission_id  uuid,
  approved_by    uuid[] not null default '{}',
  approved_at    timestamptz,
  group_note     text,                                     
  published_by   uuid references profiles (user_id) on delete set null,
  published_at   timestamptz,
  superseded_at  timestamptz,
  created_at     timestamptz not null default now()
);
-- only one current (published) version per document
create unique index one_current_version_per_document on document_versions (document_id) where status = 'published';

create table submissions (
  id                    uuid primary key default gen_random_uuid(),
  firm_id               uuid not null references firms (id) on delete cascade,
  document_id           uuid references documents (id) on delete set null,   -- the working draft it came from
  submitted_by          uuid not null references profiles (user_id) on delete cascade,
  department_id         uuid not null references departments (id),
  title                 text not null,
  category              text not null,
  folder_id             uuid not null references folders (id),
  description           text not null,
  period                text not null,
  replaces_document_id  uuid references documents (id),
  change_type           text not null default 'new',       -- 'new', 'minor' or 'major'
  change_note           text,
  proposed_version      text not null,
  proposed_name         text not null,
  suggested_viewing_tag text,
  other_department_ids  uuid[] not null default '{}',
  owner_id              uuid references profiles (user_id) on delete set null,
  review_date           date,
  approver_note         text,
  custom_tags           text[] not null default '{}',
  status                text not null default 'submitted',
  storage_path          text,                              
  file_name             text,
  ai_suggested          boolean not null default false,
  published_document_id uuid references documents (id),
  return_reason         text,                              
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

alter table document_versions
  add foreign key (submission_id) references submissions (id) on delete set null;

create table reviews (                                     
  id             uuid primary key default gen_random_uuid(),
  firm_id        uuid not null references firms (id) on delete cascade,
  submission_id  uuid not null references submissions (id) on delete cascade,
  partner_id     uuid not null references profiles (user_id) on delete cascade,
  decision       text not null,                            
  comment        text,
  edited_name    text,
  edited_version text,
  group_note     text,
  created_at     timestamptz not null default now()
);

create table review_signoffs (                           
  id              uuid primary key default gen_random_uuid(),
  firm_id         uuid not null references firms (id) on delete cascade,
  submission_id   uuid not null references submissions (id) on delete cascade,
  partner_id      uuid not null references profiles (user_id) on delete cascade,
  covering_for_id uuid references profiles (user_id) on delete set null,
  assigned_as     text not null,                           
  note            text,                                    
  decision        text,
  signed_at       timestamptz,
  created_at      timestamptz not null default now(),
  unique (submission_id, partner_id)
);

-- ANNOUNCE, ACCOUNTABILITY

create table announcements (                               
  id           uuid primary key default gen_random_uuid(),
  firm_id      uuid not null references firms (id) on delete cascade,
  document_id  uuid not null references documents (id) on delete cascade,
  version      text,
  change_note  text,
  published_at timestamptz not null default now()
);

create table notifications (
  id         uuid primary key default gen_random_uuid(),
  firm_id    uuid not null references firms (id) on delete cascade,
  user_id    uuid not null references profiles (user_id) on delete cascade,
  type       text not null,                                
  ref_id     uuid,                                       
  message    text not null,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);

create table audit_log (
  id         bigint generated always as identity primary key,
  firm_id    uuid references firms (id) on delete cascade,
  actor_id   uuid,                                         
  action     text not null,                                
  target_id  uuid,                                         
  details    jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- functions that keep two columns up to date
-- documents.search: the words full-text search looks through
create function update_document_search() returns trigger language plpgsql as $$
begin
  new.search := to_tsvector('english',
    coalesce(new.title, '') || ' ' || coalesce(new.description, '') || ' ' ||
    coalesce(new.category, '') || ' ' || coalesce(new.current_name, '') || ' ' ||
    array_to_string(new.custom_tags, ' '));
  return new;
end $$;
create trigger documents_search before insert or update on documents
  for each row execute function update_document_search();

-- submissions.updated_at: the time of the last change
create function update_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger submissions_updated_at before update on submissions
  for each row execute function update_updated_at();

-- lock every table
-- Row Level Security (RLS) on: nobody can read or write a row until a later migration adds a rule.
alter table firms             enable row level security;
alter table profiles          enable row level security;
alter table departments       enable row level security;
alter table folders           enable row level security;
alter table access_rules      enable row level security;
alter table publishing_rules  enable row level security;
alter table documents         enable row level security;
alter table document_versions enable row level security;
alter table submissions       enable row level security;
alter table reviews           enable row level security;
alter table review_signoffs   enable row level security;
alter table announcements     enable row level security;
alter table notifications     enable row level security;
alter table audit_log         enable row level security;

revoke all on all tables in schema public from anon, authenticated;