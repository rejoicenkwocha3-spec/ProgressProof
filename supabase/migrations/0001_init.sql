-- ProgressProof schema. Run once in Supabase Dashboard > SQL Editor (safe to re-run).
create extension if not exists "pgcrypto";

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, company text, created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid());

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, company)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'company')
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------- subscriptions (writes only via service role / admin page) ----------
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','starter','growth','scale')),
  status text not null default 'active' check (status in ('active','cancelled')),
  payment_ref text, activated_at timestamptz, updated_at timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own" on public.subscriptions for select using (user_id = auth.uid());

-- Users can only ASK for a plan. An admin confirms payment and activates it.
create table if not exists public.plan_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('starter','growth','scale')),
  payment_email text, status text not null default 'pending' check (status in ('pending','activated','rejected')),
  created_at timestamptz not null default now()
);
alter table public.plan_requests enable row level security;
drop policy if exists "plan_requests_select_own" on public.plan_requests;
drop policy if exists "plan_requests_insert_own" on public.plan_requests;
create policy "plan_requests_select_own" on public.plan_requests for select using (user_id = auth.uid());
create policy "plan_requests_insert_own" on public.plan_requests for insert with check (user_id = auth.uid() and status = 'pending');

-- ---------- core data ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 160),
  location text, project_type text not null default 'commercial',
  planned_start date, planned_end date, description text,
  created_at timestamptz not null default now()
);
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, zone text, trade text,
  planned_start date not null, planned_end date not null,
  quantity numeric not null default 1 check (quantity > 0), unit text,
  percent_complete numeric not null default 0 check (percent_complete between 0 and 100),
  last_observed_at timestamptz, source text not null default 'manual' check (source in ('manual','ai')),
  created_at timestamptz not null default now()
);
create index if not exists activities_project_idx on public.activities(project_id);
create table if not exists public.captures (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  zone text, captured_on date not null default current_date, note text,
  storage_path text not null, file_name text, mime_type text, size_bytes integer,
  status text not null default 'uploaded' check (status in ('uploaded','analyzed','failed')),
  created_at timestamptz not null default now()
);
create index if not exists captures_project_idx on public.captures(project_id);
create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  capture_id uuid not null references public.captures(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  model text, summary text, result jsonb not null, created_at timestamptz not null default now()
);
create table if not exists public.deviations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  capture_id uuid references public.captures(id) on delete set null,
  activity_id uuid references public.activities(id) on delete set null,
  severity text not null default 'medium' check (severity in ('low','medium','high')),
  description text not null, status text not null default 'open' check (status in ('open','resolved')),
  created_at timestamptz not null default now(), resolved_at timestamptz
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null, body text, href text, read boolean not null default false,
  created_at timestamptz not null default now()
);

do $$ declare t text; begin
  foreach t in array array['projects','activities','captures','analyses','deviations'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%1$s_owner_all" on public.%1$I', t);
    execute format('create policy "%1$s_owner_all" on public.%1$I for all using (owner_id = auth.uid()) with check (owner_id = auth.uid())', t);
  end loop;
end $$;
alter table public.notifications enable row level security;
drop policy if exists "notifications_owner_all" on public.notifications;
create policy "notifications_owner_all" on public.notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Child rows may only point at the caller's own project.
drop policy if exists "activities_owner_all" on public.activities;
create policy "activities_owner_all" on public.activities for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid() and exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));
drop policy if exists "captures_owner_all" on public.captures;
create policy "captures_owner_all" on public.captures for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid() and exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()));

-- ---------- website leads (demo / contact / newsletter forms): insert-only for the public ----------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('demo','contact','newsletter','waitlist')),
  email text not null check (char_length(email) <= 200), name text, company text, role text, message text, source text,
  created_at timestamptz not null default now()
);
alter table public.leads enable row level security;
drop policy if exists "leads_insert_public" on public.leads;
create policy "leads_insert_public" on public.leads for insert to anon, authenticated with check (true);

-- ---------- storage: private bucket, files live under <user id>/... ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('captures', 'captures', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 10485760, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists "captures_read_own" on storage.objects;
drop policy if exists "captures_write_own" on storage.objects;
drop policy if exists "captures_delete_own" on storage.objects;
create policy "captures_read_own" on storage.objects for select using (bucket_id = 'captures' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "captures_write_own" on storage.objects for insert with check (bucket_id = 'captures' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "captures_delete_own" on storage.objects for delete using (bucket_id = 'captures' and (storage.foldername(name))[1] = auth.uid()::text);
