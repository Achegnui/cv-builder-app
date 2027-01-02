create table public.cover_letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cv_id uuid not null references public.cvs(id) on delete cascade,
  job_id uuid not null references public.saved_jobs(id) on delete cascade,
  title text not null check (char_length(pg_catalog.btrim(title)) between 1 and 120),
  body text not null check (char_length(body) <= 6000),
  language text not null check (language in ('en','fr')),
  created_at timestamptz default pg_catalog.now() not null,
  updated_at timestamptz default pg_catalog.now() not null
);

create index cover_letters_user_updated_idx
  on public.cover_letters (user_id, updated_at desc);
create index cover_letters_job_idx on public.cover_letters (job_id);
create index cover_letters_cv_idx on public.cover_letters (cv_id);

alter table public.cover_letters enable row level security;

create policy cover_letters_select_own
  on public.cover_letters for select to authenticated
  using ((select auth.uid()) = user_id);
create policy cover_letters_insert_own
  on public.cover_letters for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy cover_letters_update_own
  on public.cover_letters for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy cover_letters_delete_own
  on public.cover_letters for delete to authenticated
  using ((select auth.uid()) = user_id);

create trigger handle_updated_at
  before update on public.cover_letters
  for each row execute function public.set_updated_at();

create or replace function public.enforce_cover_letter_pro()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if not exists (
      select 1
      from public.entitlements
      where user_id = new.user_id
        and expires_at > pg_catalog.now()
    ) then
      raise exception 'pro_required';
    end if;
  end if;

  if not exists (
    select 1 from public.cvs
    where id = new.cv_id and user_id = new.user_id
  ) then
    raise exception 'cv_not_owned';
  end if;

  if not exists (
    select 1 from public.saved_jobs
    where id = new.job_id and user_id = new.user_id
  ) then
    raise exception 'job_not_owned';
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_cover_letter_pro on public.cover_letters;
create trigger enforce_cover_letter_pro
  before insert or update on public.cover_letters
  for each row execute function public.enforce_cover_letter_pro();

revoke all on function public.enforce_cover_letter_pro() from public, anon, authenticated;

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
  if p_kind not in ('cv_extract','summary_draft','job_match','cover_letter') then
    return false;
  end if;

  select exists (
    select 1
    from public.entitlements
    where user_id = p_user_id
      and expires_at > pg_catalog.now()
  ) into v_is_pro;

  v_limit := case
    when p_kind = 'cover_letter' and v_is_pro then 20
    when p_kind = 'cover_letter' then 0
    when v_is_pro then 20
    else 3
  end;

  if v_limit < 1 then return false; end if;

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

