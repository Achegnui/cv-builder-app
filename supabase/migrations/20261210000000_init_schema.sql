-- Migration: 20261210000000_init_schema.sql
-- Description: CV Builder initial schema, triggers, RLS policies, and storage setup.

-- 1. Helper function for updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.clock_timestamp();
  return new;
end;
$$;

-- 2. Trigger function for new user profile creation
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'display_name'));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Tables creation

-- Profiles table (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  summary text,
  photo_path text,
  language text check (language in ('en','fr')) default 'en',
  tour_seen boolean default false,
  setup_done boolean default false,
  defaults jsonb default '{}'::jsonb check (pg_catalog.pg_column_size(defaults) < 8192),
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null
);

-- CVs table
create table public.cvs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(pg_catalog.btrim(name)) between 1 and 60),
  region_id text,
  template_id text,
  font_id text,
  style jsonb default '{}'::jsonb check (pg_catalog.pg_column_size(style) < 8192),
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null
);

-- Profile items table
create table public.profile_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  section text not null check (section in ('experience','education','skills','projects','certifications','awards','languages','publications')),
  data jsonb not null check (pg_catalog.pg_column_size(data) < 65536),
  sort_order int default 0,
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null
);

-- Vault facts table
create table public.vault_facts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  value text,
  unit text,
  context text,
  verified boolean default false,
  imported boolean default false,
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null
);

-- Saved jobs table
create table public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  is_active boolean default false,
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null
);

-- Entitlements table
create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  source text not null check (source in ('fapshi','store','admin')),
  reference text,
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null,
  constraint entitlements_expires_after_starts_check check (expires_at > starts_at)
);

-- Payments table
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  reference text unique,
  provider_trans_id text,
  amount_xaf int not null,
  status text not null check (status in ('pending','success','failed','expired')) default 'pending',
  phone_last4 text,
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null
);

-- AI usage table
create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  day date default (now() at time zone 'utc')::date not null,
  count int default 0 not null,
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null,
  constraint ai_usage_user_kind_day_key unique (user_id, kind, day)
);

-- Webhook events table (service role only, no user_id)
create table public.webhook_events (
  id text primary key,
  received_at timestamptz default pg_catalog.now() not null,
  payload jsonb
);

-- 4. Indexes
create index cvs_user_id_idx on public.cvs (user_id);
create index profile_items_user_id_idx on public.profile_items (user_id);
create index profile_items_user_section_sort_idx on public.profile_items (user_id, section, sort_order);
create index vault_facts_user_id_idx on public.vault_facts (user_id);
create index saved_jobs_user_id_idx on public.saved_jobs (user_id);
create unique index saved_jobs_one_active_per_user_idx on public.saved_jobs (user_id) where (is_active = true);
create index entitlements_user_id_idx on public.entitlements (user_id);
create index payments_user_id_idx on public.payments (user_id);
create index ai_usage_user_id_idx on public.ai_usage (user_id);

-- 5. Updated_at triggers
create trigger handle_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger handle_updated_at before update on public.cvs for each row execute function public.set_updated_at();
create trigger handle_updated_at before update on public.profile_items for each row execute function public.set_updated_at();
create trigger handle_updated_at before update on public.vault_facts for each row execute function public.set_updated_at();
create trigger handle_updated_at before update on public.saved_jobs for each row execute function public.set_updated_at();
create trigger handle_updated_at before update on public.entitlements for each row execute function public.set_updated_at();
create trigger handle_updated_at before update on public.payments for each row execute function public.set_updated_at();
create trigger handle_updated_at before update on public.ai_usage for each row execute function public.set_updated_at();


-- 6. Enable Row Level Security (RLS) on all tables
alter table public.profiles enable row level security;
alter table public.cvs enable row level security;
alter table public.profile_items enable row level security;
alter table public.vault_facts enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.entitlements enable row level security;
alter table public.payments enable row level security;
alter table public.ai_usage enable row level security;
alter table public.webhook_events enable row level security;

-- 7. RLS Policies (Authenticated role only)

-- profiles policies
create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid()) = id); -- Allow users to read their own profile row.
create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id); -- Allow users to update their own profile row.

-- cvs policies
create policy cvs_select_own on public.cvs for select to authenticated using ((select auth.uid()) = user_id); -- Allow users to read their own CVs.
create policy cvs_insert_own on public.cvs for insert to authenticated with check ((select auth.uid()) = user_id); -- Allow users to create their own CVs.
create policy cvs_update_own on public.cvs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id); -- Allow users to update their own CVs.
create policy cvs_delete_own on public.cvs for delete to authenticated using ((select auth.uid()) = user_id); -- Allow users to delete their own CVs.

-- profile_items policies
create policy profile_items_select_own on public.profile_items for select to authenticated using ((select auth.uid()) = user_id); -- Allow users to read their own profile items.
create policy profile_items_insert_own on public.profile_items for insert to authenticated with check ((select auth.uid()) = user_id); -- Allow users to create their own profile items.
create policy profile_items_update_own on public.profile_items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id); -- Allow users to update their own profile items.
create policy profile_items_delete_own on public.profile_items for delete to authenticated using ((select auth.uid()) = user_id); -- Allow users to delete their own profile items.

-- vault_facts policies
create policy vault_facts_select_own on public.vault_facts for select to authenticated using ((select auth.uid()) = user_id); -- Allow users to read their own vault facts.
create policy vault_facts_insert_own on public.vault_facts for insert to authenticated with check ((select auth.uid()) = user_id); -- Allow users to create their own vault facts.
create policy vault_facts_update_own on public.vault_facts for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id); -- Allow users to update their own vault facts.
create policy vault_facts_delete_own on public.vault_facts for delete to authenticated using ((select auth.uid()) = user_id); -- Allow users to delete their own vault facts.

-- saved_jobs policies
create policy saved_jobs_select_own on public.saved_jobs for select to authenticated using ((select auth.uid()) = user_id); -- Allow users to read their own saved jobs.
create policy saved_jobs_insert_own on public.saved_jobs for insert to authenticated with check ((select auth.uid()) = user_id); -- Allow users to create their own saved jobs.
create policy saved_jobs_update_own on public.saved_jobs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id); -- Allow users to update their own saved jobs.
create policy saved_jobs_delete_own on public.saved_jobs for delete to authenticated using ((select auth.uid()) = user_id); -- Allow users to delete their own saved jobs.


-- entitlements policies (SELECT only for clients)
create policy entitlements_select_own on public.entitlements for select to authenticated using ((select auth.uid()) = user_id); -- Allow users to read their own entitlements.

-- payments policies (SELECT only for clients)
create policy payments_select_own on public.payments for select to authenticated using ((select auth.uid()) = user_id); -- Allow users to read their own payments.

-- ai_usage policies (SELECT only for clients)
create policy ai_usage_select_own on public.ai_usage for select to authenticated using ((select auth.uid()) = user_id); -- Allow users to read their own AI usage records.

-- webhook_events has RLS enabled with zero client policies (service role only access).

-- 8. Storage: private bucket 'avatars' and policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy avatars_select_own on storage.objects for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text)); -- Allow users to view their own avatar files.
create policy avatars_insert_own on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text)); -- Allow users to upload their own avatar files.
create policy avatars_update_own on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text)) with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text)); -- Allow users to update their own avatar files.
create policy avatars_delete_own on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text)); -- Allow users to delete their own avatar files.

-- 9. Revocations
revoke all on all tables in schema public from anon;
revoke all on public.webhook_events from authenticated;
revoke insert, update, delete on public.entitlements, public.payments, public.ai_usage from authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;


