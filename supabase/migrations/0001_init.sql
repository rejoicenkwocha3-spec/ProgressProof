-- ProgressProof schema. Run once in Supabase Dashboard > SQL Editor (safe to re-run).
create extension if not exists "pgcrypto";

-- ---------- profiles ----------
create table if not exists public.pp_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, company text, created_at timestamptz not null default now()
);
alter table public.pp_profiles enable row level security;
drop policy if exists "pp_profiles_select_own" on public.pp_profiles;
drop policy if exists "pp_profiles_update_own" on public.pp_profiles;
create policy "pp_profiles_select_own" on public.pp_profiles for select using (id = auth.uid());
create policy "pp_profiles_update_own" on public.pp_profiles for update using (id = auth.uid());

create or replace function public.pp_handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.pp_profiles (id, full_name, company)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'company')
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists pp_on_auth_user_created on auth.users;
create trigger pp_on_auth_user_created after insert on auth.users for each row execute function public.pp_handle_new_user();

-- ---------- subscriptions (writes only via service role / admin page) ----------
create table if not exists public.pp_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','starter','growth','scale')),
  status text not null default 'active' check (status in ('active','cancelled')),
  payment_ref text, activated_at timestamptz, updated_at timestamptz not null default now()
);
alter table public.pp_subscriptions enable row level security;
drop policy if exists "pp_subscriptions_select_own" on public.pp_subscriptions;
create policy "pp_subscriptions_select_own" on public.pp_subscriptions for select using (user_id = auth.uid());

-- Users can only ASK for a plan. An admin confirms payment and activates it.
create table if not exists public.pp_plan_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('starter','growth','scale')),
  payment_email text, status text not null default 'pending' check (status in ('pending','activated','rejected')),
  created_at timestamptz not null default now()
);
alter table public.pp_plan_requests enable row level security;
drop policy if exists "pp_plan_requests_select_own" on public.pp_plan_requests;
drop policy if exists "pp_plan_requests_insert_own" on public.pp_plan_requests;
create policy "pp_plan_requests_select_own" on public.pp_plan_requests for select using (user_id = auth.uid());
create policy "pp_plan_requests_insert_own" on public.pp_plan_requests for insert with check (user_id = auth.uid() and status = 'pending');

-- ---------- core data ----------
create table if not exists public.pp_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 160),
  location text, project_type text not null default 'commercial',
  planned_start date, planned_end date, description text,
  created_at timestamptz not null default now()
);
create table if not exists public.pp_activities (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.pp_projects(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, zone text, trade text,
  planned_start date not null, planned_end date not null,
  quantity numeric not null default 1 check (quantity > 0), unit text,
  percent_complete numeric not null default 0 check (percent_complete between 0 and 100),
  last_observed_at timestamptz, source text not null default 'manual' check (source in ('manual','ai')),
  created_at timestamptz not null default now()
);
create index if not exists pp_activities_project_idx on public.pp_activities(project_id);
create table if not exists public.pp_captures (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.pp_projects(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  zone text, captured_on date not null default current_date, note text,
  storage_path text not null, file_name text, mime_type text, size_bytes integer,
  status text not null default 'uploaded' check (status in ('uploaded','analyzed','failed')),
  created_at timestamptz not null default now()
);
create index if not exists pp_captures_project_idx on public.pp_captures(project_id);
create table if not exists public.pp_analyses (
  id uuid primary key default gen_random_uuid(),
  capture_id uuid not null references public.pp_captures(id) on delete cascade,
  project_id uuid not null references public.pp_projects(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  model text, summary text, result jsonb not null, created_at timestamptz not null default now()
);
create table if not exists public.pp_deviations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.pp_projects(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  capture_id uuid references public.pp_captures(id) on delete set null,
  activity_id uuid references public.pp_activities(id) on delete set null,
  severity text not null default 'medium' check (severity in ('low','medium','high')),
  description text not null, status text not null default 'open' check (status in ('open','resolved')),
  created_at timestamptz not null default now(), resolved_at timestamptz
);
create table if not exists public.pp_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null, body text, href text, read boolean not null default false,
  created_at timestamptz not null default now()
);

do $$ declare t text; begin
  foreach t in array array['pp_projects','pp_activities','pp_captures','pp_analyses','pp_deviations'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%1$s_owner_all" on public.%1$I', t);
    execute format('create policy "%1$s_owner_all" on public.%1$I for all using (owner_id = auth.uid()) with check (owner_id = auth.uid())', t);
  end loop;
end $$;
alter table public.pp_notifications enable row level security;
drop policy if exists "pp_notifications_owner_all" on public.pp_notifications;
create policy "pp_notifications_owner_all" on public.pp_notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Child rows may only point at the caller's own project.
drop policy if exists "pp_activities_owner_all" on public.pp_activities;
create policy "pp_activities_owner_all" on public.pp_activities for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid() and exists (select 1 from public.pp_projects p where p.id = project_id and p.owner_id = auth.uid()));
drop policy if exists "pp_captures_owner_all" on public.pp_captures;
create policy "pp_captures_owner_all" on public.pp_captures for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid() and exists (select 1 from public.pp_projects p where p.id = project_id and p.owner_id = auth.uid()));

-- ---------- website leads (demo / contact / newsletter forms): insert-only for the public ----------
create table if not exists public.pp_leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('demo','contact','newsletter','waitlist')),
  email text not null check (char_length(email) <= 200), name text, company text, role text, message text, source text,
  created_at timestamptz not null default now()
);
alter table public.pp_leads enable row level security;
drop policy if exists "pp_leads_insert_public" on public.pp_leads;
create policy "pp_leads_insert_public" on public.pp_leads for insert to anon, authenticated with check (true);

-- ---------- storage: private bucket, files live under <user id>/... ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pp-captures', 'pp-captures', false, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 10485760, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists "pp_captures_read_own" on storage.objects;
drop policy if exists "pp_captures_write_own" on storage.objects;
drop policy if exists "pp_captures_delete_own" on storage.objects;
create policy "pp_captures_read_own" on storage.objects for select using (bucket_id = 'pp-captures' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "pp_captures_write_own" on storage.objects for insert with check (bucket_id = 'pp-captures' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "pp_captures_delete_own" on storage.objects for delete using (bucket_id = 'pp-captures' and (storage.foldername(name))[1] = auth.uid()::text);
