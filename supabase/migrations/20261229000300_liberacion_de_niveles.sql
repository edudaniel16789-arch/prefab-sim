-- Calendario de clase: el docente abre cada nivel sin volver a publicar el sitio.
-- Migración aditiva: no toca perfiles, progreso ni intentos.
create table public.level_release (
  level_id    int primary key check (level_id between 1 and 14),
  released    boolean not null default false,
  released_at timestamptz
);

insert into public.level_release (level_id, released, released_at)
select n, n = 1, case when n = 1 then now() end from generate_series(1, 14) as n;

-- La fecha la pone el servidor: el navegador solo puede cambiar el interruptor.
create function privado.fechar_liberacion() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.released is distinct from old.released then
    new.released_at := case when new.released then now() end;
  end if;
  return new;
end;
$$;
revoke all on function privado.fechar_liberacion() from public, anon, authenticated;

create trigger prefabsim_fechar_liberacion before update on public.level_release
  for each row execute function privado.fechar_liberacion();

alter table public.level_release enable row level security;
create policy liberacion_leer on public.level_release for select to authenticated using (true);
create policy liberacion_editar on public.level_release for update to authenticated
  using ((select privado.es_docente())) with check ((select privado.es_docente()));

revoke all on public.level_release from public, anon, authenticated;
grant select on public.level_release to authenticated;
grant update (released) on public.level_release to authenticated;
