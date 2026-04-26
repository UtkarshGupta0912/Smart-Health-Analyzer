-- ══════════════════════════════════════════════════════
-- Smart Health Analyzer — Supabase Setup SQL (v2)
-- ══════════════════════════════════════════════════════
-- Run this in: Supabase → SQL Editor → New query → Run
-- Safe to run multiple times — all conflicts handled
-- ══════════════════════════════════════════════════════

-- 1. Profiles
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles_policy" on public.profiles;
create policy "profiles_policy" on public.profiles
  for all using (auth.uid() = id);

-- 2. Family members
create table if not exists public.family_members (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete cascade not null,
  name       text not null,
  age        integer,
  gender     text,
  relation   text,
  created_at timestamptz default now()
);
alter table public.family_members enable row level security;
drop policy if exists "family_members_policy" on public.family_members;
create policy "family_members_policy" on public.family_members
  for all using (auth.uid() = user_id);

-- 3. Reports
create table if not exists public.reports (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid references auth.users(id) on delete cascade not null,
  member_id        uuid references public.family_members(id) on delete set null,
  member_name      text,
  file_name        text not null,
  file_type        text,
  file_url         text,
  file_path        text,
  analysis_status  text default 'pending',
  has_abnormal     boolean default false,
  created_at       timestamptz default now(),
  analyzed_at      timestamptz
);
alter table public.reports enable row level security;
drop policy if exists "reports_policy" on public.reports;
create policy "reports_policy" on public.reports
  for all using (auth.uid() = user_id);

-- 4. Analyses
create table if not exists public.analyses (
  id               uuid primary key default gen_random_uuid(),
  report_id        uuid references public.reports(id) on delete cascade unique,
  user_id          uuid references auth.users(id) on delete cascade not null,
  parameters       jsonb default '[]',
  summary          text,
  key_findings     jsonb default '[]',
  lifestyle_advice jsonb default '[]',
  home_remedies    jsonb default '[]',
  disclaimer       text,
  created_at       timestamptz default now()
);
alter table public.analyses enable row level security;
drop policy if exists "analyses_select" on public.analyses;
drop policy if exists "analyses_insert" on public.analyses;
drop policy if exists "analyses_update" on public.analyses;
drop policy if exists "analyses_delete" on public.analyses;
create policy "analyses_select" on public.analyses for select using (auth.uid() = user_id);
create policy "analyses_insert" on public.analyses for insert with check (auth.uid() = user_id);
create policy "analyses_update" on public.analyses for update using (auth.uid() = user_id);

-- 5. Storage bucket
do $$
begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values (
    'medical-reports', 'medical-reports', false, 10485760,
    array['image/jpeg','image/png','image/webp','application/pdf']
  );
exception when unique_violation then
  raise notice 'Bucket already exists, skipping.';
end $$;

-- Storage policies (drop all first, then recreate)
drop policy if exists "storage_insert" on storage.objects;
drop policy if exists "storage_select" on storage.objects;
drop policy if exists "storage_delete" on storage.objects;
drop policy if exists "storage_update" on storage.objects;

create policy "storage_insert" on storage.objects
  for insert with check (
    bucket_id = 'medical-reports'
    and auth.uid()::text = (string_to_array(name, '/'))[1]
  );

create policy "storage_select" on storage.objects
  for select using (
    bucket_id = 'medical-reports'
    and auth.uid()::text = (string_to_array(name, '/'))[1]
  );

create policy "storage_delete" on storage.objects
  for delete using (
    bucket_id = 'medical-reports'
    and auth.uid()::text = (string_to_array(name, '/'))[1]
  );

create policy "storage_update" on storage.objects
  for update using (
    bucket_id = 'medical-reports'
    and auth.uid()::text = (string_to_array(name, '/'))[1]
  );

select 'Setup complete! All tables and storage bucket ready.' as status;
