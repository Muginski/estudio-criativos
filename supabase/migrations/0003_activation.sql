-- A PK de codigo + FOR UPDATE serializam inclusive chamadas de aparelhos distintos.
-- Repetir no mesmo aparelho devolve o prazo original, inclusive vencido.
create or replace function public.activate(codigo text, p_device text default null)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare r public.activations;
begin
  if p_device is null or length(trim(p_device)) = 0 then
    raise exception 'aparelho obrigatorio';
  end if;
  select * into r from public.activations a
    where a.codigo = upper(trim(activate.codigo)) for update;
  if not found then raise exception 'codigo invalido'; end if;
  if r.used_at is not null then
    if r.device_id is distinct from p_device then
      raise exception 'codigo ja utilizado';
    end if;
    return r.until;
  end if;
  if r.days <= 0 then raise exception 'prazo invalido'; end if;
  update public.activations
    set used_at = now(), device_id = p_device,
        until = now() + r.days * interval '24 hours'
    where activations.codigo = r.codigo returning * into r;
  return r.until;
end $$;

revoke all on function public.activate(text, text) from public;
grant execute on function public.activate(text, text) to anon;
