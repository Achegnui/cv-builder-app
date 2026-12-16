create or replace function public.activate_job(p_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (select 1 from public.saved_jobs where id = p_id) then
    raise exception 'job not found';
  end if;
  update public.saved_jobs set is_active = false where is_active = true and id <> p_id;
  update public.saved_jobs set is_active = true where id = p_id;
end;
$$;

revoke execute on function public.activate_job(uuid) from public, anon;
grant execute on function public.activate_job(uuid) to authenticated;
