-- Store each payment plan and the last four digits used for safe pending-payment reuse.
alter table public.payments
  add column if not exists plan text;

update public.payments set plan = 'pro30' where plan is null;

alter table public.payments
  alter column plan set default 'pro30',
  alter column plan set not null;

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'payments_plan_check'
      and conrelid = 'public.payments'::regclass
  ) then
    alter table public.payments
      add constraint payments_plan_check
      check (plan in ('pro30','pro90'));
  end if;
end;
$$;

create index if not exists payments_pending_reuse_idx
  on public.payments (user_id, status, plan, phone_last4, created_at desc);

-- Free plan limits are insert-only, so existing CVs and saved jobs remain unchanged.
create or replace function public.enforce_free_cv_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_pro boolean;
begin
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext('cv:' || new.user_id::text)
  );

  select exists (
    select 1
    from public.entitlements
    where user_id = new.user_id
      and expires_at > pg_catalog.now()
  ) into v_is_pro;

  if not v_is_pro
    and (select count(*) from public.cvs where user_id = new.user_id) >= 2
  then
    raise exception 'cv_limit';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_free_job_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_pro boolean;
begin
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext('job:' || new.user_id::text)
  );

  select exists (
    select 1
    from public.entitlements
    where user_id = new.user_id
      and expires_at > pg_catalog.now()
  ) into v_is_pro;

  if not v_is_pro
    and (select count(*) from public.saved_jobs where user_id = new.user_id) >= 5
  then
    raise exception 'job_limit';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_free_cv_limit on public.cvs;
create trigger enforce_free_cv_limit
  before insert on public.cvs
  for each row execute function public.enforce_free_cv_limit();

drop trigger if exists enforce_free_job_limit on public.saved_jobs;
create trigger enforce_free_job_limit
  before insert on public.saved_jobs
  for each row execute function public.enforce_free_job_limit();

revoke all on function public.enforce_free_cv_limit() from public, anon, authenticated;
revoke all on function public.enforce_free_job_limit() from public, anon, authenticated;

-- One atomic daily quota for each server AI function.
create or replace function public.consume_plan_ai_quota(p_user_id uuid, p_kind text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_limit int;
  v_count int;
  v_is_pro boolean;
begin
  if p_kind not in ('cv_extract','summary_draft','job_match') then
    return false;
  end if;

  select exists (
    select 1
    from public.entitlements
    where user_id = p_user_id
      and expires_at > pg_catalog.now()
  ) into v_is_pro;

  v_limit := case when v_is_pro then 20 else 3 end;

  insert into public.ai_usage as u (user_id, kind, day, count)
  values (p_user_id, p_kind, (now() at time zone 'utc')::date, 1)
  on conflict (user_id, kind, day)
  do update set count = u.count + 1,
                updated_at = pg_catalog.clock_timestamp()
  where u.count < v_limit
  returning u.count into v_count;

  return v_count is not null;
end;
$$;

revoke all on function public.consume_plan_ai_quota(uuid, text) from public, anon, authenticated;
grant execute on function public.consume_plan_ai_quota(uuid, text) to service_role;

-- Apply a successful payment once, granting the plan's exact duration.
create or replace function public.apply_payment_status(p_payment_id uuid, p_status text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pay public.payments%rowtype;
  v_start timestamptz;
  v_days int;
begin
  if p_status not in ('success','failed','expired') then
    raise exception 'invalid status';
  end if;

  select * into v_pay from public.payments where id = p_payment_id for update;
  if not found then return null; end if;

  if v_pay.status = 'success' or (v_pay.status <> 'pending' and p_status <> 'success') then
    return v_pay.status;
  end if;

  update public.payments set status = p_status where id = p_payment_id;

  if p_status = 'success' then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_pay.user_id::text));
    select greatest(now(), coalesce(max(expires_at), now()))
      into v_start
      from public.entitlements
      where user_id = v_pay.user_id;

    v_days := case v_pay.plan
      when 'pro30' then 30
      when 'pro90' then 90
      else 30
    end;

    insert into public.entitlements (user_id, starts_at, expires_at, source, reference)
    values (
      v_pay.user_id,
      v_start,
      v_start + pg_catalog.make_interval(days => v_days),
      'fapshi',
      v_pay.reference
    );
  end if;

  return p_status;
end;
$$;

revoke all on function public.apply_payment_status(uuid, text) from public, anon, authenticated;
grant execute on function public.apply_payment_status(uuid, text) to service_role;
