create table public.cv_shares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cv_id uuid not null references public.cvs(id) on delete cascade,
  token text not null unique default pg_catalog.replace(
    gen_random_uuid()::text || gen_random_uuid()::text,
    '-',
    ''
  ),
  enabled boolean not null default false,
  show_email boolean not null default false,
  show_phone boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint cv_shares_one_per_cv unique (cv_id),
  constraint cv_shares_token_length_check check (char_length(token) >= 32)
);

create index cv_shares_user_id_idx on public.cv_shares (user_id);

create trigger handle_updated_at
  before update on public.cv_shares
  for each row execute function public.set_updated_at();

create or replace function public.enforce_cv_share_rules()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_cv_belongs boolean;
  v_is_pro boolean;
begin
  select exists (
    select 1
    from public.cvs
    where id = new.cv_id
      and user_id = new.user_id
  ) into v_cv_belongs;

  if not v_cv_belongs then
    raise exception 'cv_not_owned';
  end if;

  if tg_op = 'INSERT' then
    new.token := pg_catalog.replace(
      gen_random_uuid()::text || gen_random_uuid()::text,
      '-',
      ''
    );
  elsif new.token is distinct from old.token then
    raise exception 'cv_share_token_immutable';
  end if;

  if (tg_op = 'INSERT' and new.enabled)
     or (tg_op = 'UPDATE' and new.enabled and not old.enabled)
  then
    select exists (
      select 1
      from public.entitlements
      where user_id = new.user_id
        and expires_at > pg_catalog.now()
    ) into v_is_pro;
    if not v_is_pro then
      raise exception 'pro_required';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_cv_share_rules on public.cv_shares;
create trigger enforce_cv_share_rules
  before insert or update on public.cv_shares
  for each row execute function public.enforce_cv_share_rules();

alter table public.cv_shares enable row level security;

create policy cv_shares_select_own
  on public.cv_shares for select to authenticated
  using ((select auth.uid()) = user_id);

create policy cv_shares_insert_own
  on public.cv_shares for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.cvs
      where public.cvs.id = cv_id
        and public.cvs.user_id = (select auth.uid())
    )
  );

create policy cv_shares_update_own
  on public.cv_shares for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.cvs
      where public.cvs.id = cv_id
        and public.cvs.user_id = (select auth.uid())
    )
  );

create policy cv_shares_delete_own
  on public.cv_shares for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.cv_shares from anon;
revoke all on function public.enforce_cv_share_rules() from public, anon, authenticated;
