-- Fichero de Proveedores: coleccionable de los niveles 5 a 14.
-- Migración aditiva: no toca perfiles, progreso, intentos ni liberaciones.
create table public.supplier_cards (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id      text not null check (card_id ~ '^p(0[5-9]|1[0-4])$'),
  status       text not null check (status in ('incompleta', 'verificada')),
  collected_at timestamptz not null default now(),
  primary key (user_id, card_id)
);

-- Una ficha verificada nunca vuelve a incompleta; dueño, ficha y fecha no cambian.
create function privado.proteger_ficha() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.user_id := old.user_id;
  new.card_id := old.card_id;
  new.collected_at := old.collected_at;
  if old.status = 'verificada' then
    new.status := 'verificada';
  end if;
  return new;
end;
$$;
revoke all on function privado.proteger_ficha() from public, anon, authenticated;

create trigger prefabsim_proteger_ficha before update on public.supplier_cards
  for each row execute function privado.proteger_ficha();

alter table public.supplier_cards enable row level security;
create policy fichas_leer on public.supplier_cards for select to authenticated
  using (user_id = (select auth.uid()) or (select privado.es_docente()));
create policy fichas_agregar on public.supplier_cards for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy fichas_editar on public.supplier_cards for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.supplier_cards from public, anon, authenticated;
grant select on public.supplier_cards to authenticated;
grant insert (user_id, card_id, status), update (user_id, card_id, status) on public.supplier_cards to authenticated;

-- Conteo por alumno para el panel (una sola respuesta, sin límite de filas).
create function public.panel_fichas() returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not privado.es_docente() then
    raise exception 'SOLO_DOCENTE' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_object_agg(t.user_id, jsonb_build_object('verificadas', t.v, 'incompletas', t.i))
    from (select user_id, count(*) filter (where status = 'verificada') as v, count(*) filter (where status = 'incompleta') as i
          from public.supplier_cards group by user_id) t), '{}'::jsonb);
end;
$$;
revoke all on function public.panel_fichas() from public, anon;
grant execute on function public.panel_fichas() to authenticated;
