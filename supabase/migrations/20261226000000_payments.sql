-- Applies a status confirmed by Fapshi, and grants the pass exactly once
create or replace function public.apply_payment_status(p_payment_id uuid, p_status text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pay public.payments%rowtype;
  v_start timestamptz;
begin
  if p_status not in ('success','failed','expired') then
    raise exception 'invalid status';
  end if;

  select * into v_pay from public.payments where id = p_payment_id for update;
  if not found then return null; end if;

  -- success is final; a failed one can still become success if Fapshi says so
  if v_pay.status = 'success' or (v_pay.status <> 'pending' and p_status <> 'success') then
    return v_pay.status;
  end if;

  update public.payments set status = p_status where id = p_payment_id;

  if p_status = 'success' then
    -- one grant at a time per user, so two passes stack correctly
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_pay.user_id::text));
    select greatest(now(), coalesce(max(expires_at), now())) into v_start
      from public.entitlements where user_id = v_pay.user_id;
    insert into public.entitlements (user_id, starts_at, expires_at, source, reference)
    values (v_pay.user_id, v_start, v_start + interval '30 days', 'fapshi', v_pay.reference);
  end if;

  return p_status;
end;
$$;

revoke all on function public.apply_payment_status(uuid, text) from public, anon, authenticated;
grant execute on function public.apply_payment_status(uuid, text) to service_role;
