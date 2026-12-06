-- Manual RLS test script for CV Builder
-- Instructions to run: Execute this script in the Supabase SQL Editor.
-- It tests row level security isolation between User A and User B.
-- Placeholder UUIDs used:
-- User A: '11111111-1111-1111-1111-111111111111'
-- User B: '22222222-2222-2222-2222-222222222222'
-- To test with real users, replace these placeholders with valid auth.users UUIDs.

begin;

-- 1. Setup mock users in auth.users if not already present
insert into auth.users (id, email, raw_user_meta_data)
values 
  ('11111111-1111-1111-1111-111111111111', 'usera@test.com', '{"display_name": "User A"}'::jsonb),
  ('22222222-2222-2222-2222-222222222222', 'userb@test.com', '{"display_name": "User B"}'::jsonb)
on conflict (id) do nothing;

-- 2. Switch to User A context
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);

-- User A creates test records
insert into public.cvs (user_id, name) values ('11111111-1111-1111-1111-111111111111', 'User A CV');
insert into public.profile_items (user_id, section, data) values ('11111111-1111-1111-1111-111111111111', 'skills', '{"skill": "TypeScript"}'::jsonb);
insert into public.vault_facts (user_id, label, value) values ('11111111-1111-1111-1111-111111111111', 'Experience', '5 years');
insert into public.saved_jobs (user_id, title, body, is_active) values ('11111111-1111-1111-1111-111111111111', 'Software Engineer', 'Job description A', true);

-- 3. Switch to User B context
select set_config('request.jwt.claims', '{"sub": "22222222-2222-2222-2222-222222222222", "role": "authenticated"}', true);
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', true);

-- Test 1: User B cannot see User A's rows (expect 0 rows)
select count(*) as user_a_cvs_visible_to_b from public.cvs where user_id = '11111111-1111-1111-1111-111111111111';
select count(*) as user_a_items_visible_to_b from public.profile_items where user_id = '11111111-1111-1111-1111-111111111111';
select count(*) as user_a_facts_visible_to_b from public.vault_facts where user_id = '11111111-1111-1111-1111-111111111111';
select count(*) as user_a_jobs_visible_to_b from public.saved_jobs where user_id = '11111111-1111-1111-1111-111111111111';

-- Test 2: User B cannot update User A's rows (expect 0 affected)
update public.cvs set name = 'Hacked CV' where user_id = '11111111-1111-1111-1111-111111111111';

-- Test 3: User B cannot delete User A's rows (expect 0 affected)
delete from public.cvs where user_id = '11111111-1111-1111-1111-111111111111';

-- Test 4: User B cannot write to entitlements, payments, or ai_usage
do $$
begin
  insert into public.entitlements (user_id, source, starts_at, expires_at) 
  values ('22222222-2222-2222-2222-222222222222', 'admin', now(), now() + interval '1 day');
  raise exception 'Expected insert entitlement to fail';
exception when insufficient_privilege or new_row_violates_row_level_security_policy then
  raise notice 'Entitlement insert correctly blocked by RLS';
end $$;

-- Test 5: User B cannot read webhook_events (expect 0 rows)
select count(*) as webhook_events_visible_to_b from public.webhook_events;

rollback;
