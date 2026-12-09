-- Consulta somente o prazo do aparelho; não expõe códigos nem permite escrita.
create or replace function public.entitlement(p_device text)
returns timestamptz
language sql
stable
security definer
set search_path = public
as $$
  select max(a.until) from public.activations a
  where a.device_id = p_device and a.used_at is not null
    and p_device is not null and length(trim(p_device)) > 0;
$$;

revoke all on function public.entitlement(text) from public;
grant execute on function public.entitlement(text) to anon;
