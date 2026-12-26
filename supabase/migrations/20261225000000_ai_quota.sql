create or replace function public.consume_ai_quota(p_user_id uuid, p_kind text, p_limit int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
begin
  if p_limit < 1 then return false; end if;

  insert into public.ai_usage as u (user_id, kind, day, count)
  values (p_user_id, p_kind, (now() at time zone 'utc')::date, 1)
  on conflict (user_id, kind, day)
  do update set count = u.count + 1 where u.count < p_limit
  returning u.count into v_count;

  return v_count is not null;
end;
$$;

revoke all on function public.consume_ai_quota(uuid, text, int) from public, anon, authenticated;
grant execute on function public.consume_ai_quota(uuid, text, int) to service_role;