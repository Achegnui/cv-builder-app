begin;

-- Two fake users (rolled back at the end). If this insert errors, create two real
-- test users in the dashboard and replace the two UUIDs everywhere below.
insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'usera@test.com', '{"full_name":"User A"}'::jsonb),
  ('22222222-2222-2222-2222-222222222222', 'userb@test.com', '{"full_name":"User B"}'::jsonb)
on conflict (id) do nothing;

-- ===== User A =====
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

insert into public.cvs (user_id, name) values ('11111111-1111-1111-1111-111111111111', 'User A CV');
insert into public.profile_items (user_id, section, data) values ('11111111-1111-1111-1111-111111111111', 'skills', '{"skill":"TypeScript"}');
insert into public.vault_facts (user_id, label, value) values ('11111111-1111-1111-1111-111111111111', 'Experience', '5 years');
insert into public.saved_jobs (user_id, title, body, is_active) values ('11111111-1111-1111-1111-111111111111', 'Engineer', 'Job A', true);

do $$
declare n int;
begin
  -- positive controls: A sees and edits their own data
  assert (select count(*) from public.cvs) = 1, 'A should see exactly 1 CV';
  assert (select count(*) from public.profile_items) = 1, 'A should see 1 profile item';
  assert (select count(*) from public.vault_facts) = 1, 'A should see 1 vault fact';
  assert (select count(*) from public.saved_jobs) = 1, 'A should see 1 saved job';
  update public.cvs set name = 'Renamed by A';
  get diagnostics n = row_count;
  assert n = 1, 'A should be able to update their own CV';
  assert (select count(*) from public.profiles) = 1, 'A should see only their own profile';

  -- A must not forge a row for B
  begin
    insert into public.cvs (user_id, name) values ('22222222-2222-2222-2222-222222222222', 'forged');
    raise exception 'FAIL: A inserted a CV for B';
  exception when insufficient_privilege then null; end;
end $$;

-- ===== User B =====
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);

do $$
declare n int;
begin
  -- B sees nothing of A's
  assert (select count(*) from public.cvs) = 0, 'FAIL: B sees A cvs';
  assert (select count(*) from public.profile_items) = 0, 'FAIL: B sees A profile_items';
  assert (select count(*) from public.vault_facts) = 0, 'FAIL: B sees A vault_facts';
  assert (select count(*) from public.saved_jobs) = 0, 'FAIL: B sees A saved_jobs';
  assert (select count(*) from public.profiles where id = '11111111-1111-1111-1111-111111111111') = 0, 'FAIL: B sees A profile';

  -- B cannot change or delete A's rows
  update public.cvs set name = 'Hacked'; get diagnostics n = row_count;
  assert n = 0, 'FAIL: B updated A cvs';
  delete from public.cvs; get diagnostics n = row_count;
  assert n = 0, 'FAIL: B deleted A cvs';
  update public.profiles set display_name = 'Hacked' where id = '11111111-1111-1111-1111-111111111111'; get diagnostics n = row_count;
  assert n = 0, 'FAIL: B updated A profile';

  -- B cannot move their own row to A
  insert into public.cvs (user_id, name) values ('22222222-2222-2222-2222-222222222222', 'B CV');
  begin
    update public.cvs set user_id = '11111111-1111-1111-1111-111111111111' where name = 'B CV';
    raise exception 'FAIL: B reassigned a CV to A';
  exception when insufficient_privilege then null; end;

  -- B cannot write to server-only tables
  begin
    insert into public.entitlements (user_id, source, starts_at, expires_at)
    values ('22222222-2222-2222-2222-222222222222', 'admin', now(), now() + interval '1 day');
    raise exception 'FAIL: B inserted an entitlement';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.payments (user_id, provider, reference, amount_xaf, status)
    values ('22222222-2222-2222-2222-222222222222', 'fapshi', 'x1', 1000, 'success');
    raise exception 'FAIL: B inserted a payment';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.ai_usage (user_id, kind, count) values ('22222222-2222-2222-2222-222222222222', 'extract', 0);
    raise exception 'FAIL: B inserted ai_usage';
  exception when insufficient_privilege then null; end;

  -- webhook_events: either denied or empty
  begin
    assert (select count(*) from public.webhook_events) = 0, 'FAIL: B reads webhook_events';
  exception when insufficient_privilege then null; end;
end $$;

-- ===== Logged out (anon) =====
reset role;
set local role anon;
do $$
begin
  begin
    assert (select count(*) from public.cvs) = 0, 'FAIL: anon reads cvs';
  exception when insufficient_privilege then null; end;
  begin
    assert (select count(*) from public.profiles) = 0, 'FAIL: anon reads profiles';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
rollback;
select 'ALL RLS CHECKS PASSED' as result;