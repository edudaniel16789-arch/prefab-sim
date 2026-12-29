-- PREFAB-SIM · Migración 1: esquema inicial.
-- Regla del proyecto: esta migración ya no se edita después de publicarse.
-- Todo cambio posterior es una migración NUEVA, aditiva y compatible hacia atrás.

-- ───────────── Esquema privado (la API de Supabase no lo expone) ─────────────
create schema if not exists privado;
revoke all on schema privado from public;

-- ───────────── Tablas ─────────────
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique check (char_length(username) between 3 and 30),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  group_label  text check (char_length(group_label) <= 40),
  role         text not null default 'alumno' check (role in ('alumno', 'docente')),
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz
);

create table public.level_progress (
  user_id            uuid not null references public.profiles (id) on delete cascade,
  level_id           int  not null check (level_id between 1 and 14),
  best_score         int  not null check (best_score between 0 and 1000),
  best_rank          text not null,
  attempts           int  not null default 1 check (attempts >= 0),
  first_completed_at timestamptz,
  last_played_at     timestamptz not null default now(),
  breakdown          jsonb not null default '{}'::jsonb,
  content_version    text not null,
  primary key (user_id, level_id)
);
comment on column public.level_progress.breakdown is 'Desglose del MEJOR intento.';
comment on column public.level_progress.content_version is
  'Versión del ÚLTIMO intento jugado; si difiere de la vigente, el mapa avisa que el nivel cambió.';

create table public.attempts (
  id               uuid primary key,  -- lo genera el navegador: reenviar no duplica
  user_id          uuid not null references public.profiles (id) on delete cascade,
  level_id         int  not null check (level_id between 1 and 14),
  score            int  not null check (score between 0 and 1000),
  rank             text not null,
  duration_seconds int  not null check (duration_seconds between 0 and 86400),
  breakdown        jsonb not null default '{}'::jsonb check (pg_column_size(breakdown) <= 20000),
  content_version  text not null check (char_length(content_version) <= 20),
  created_at       timestamptz not null default now()
);
create index attempts_usuario_fecha on public.attempts (user_id, created_at desc);
create index attempts_nivel on public.attempts (level_id);

create table public.app_config (
  key       text primary key,
  value     text not null,
  is_public boolean not null default false
);
insert into public.app_config (key, value, is_public) values ('version_minima', '1.0.0', true);
-- El código de grupo ('codigo_grupo') NO se escribe aquí: el repositorio es público.
-- Se siembra con el comando documentado en README.md.

-- ───────────── Funciones de apoyo ─────────────
create function privado.es_docente() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'docente');
$$;

create function privado.rango(p_score int) returns text
language sql immutable set search_path = '' as $$
  select case when p_score >= 850 then 'Oro'
              when p_score >= 600 then 'Plata'
              when p_score >= 300 then 'Bronce'
              else 'Contrato no aprobado' end;
$$;

-- ───────────── Registro de cuentas ─────────────
-- Los errores PTxxx llegan al navegador con ese estado HTTP y su mensaje.
-- Antes de crear la cuenta: exige el código de grupo y lo borra de los metadatos.
create function privado.validar_registro() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_codigo text;
begin
  select value into v_codigo from public.app_config where key = 'codigo_grupo';
  if v_codigo is null
     or lower(btrim(coalesce(new.raw_user_meta_data ->> 'codigo_grupo', ''))) <> lower(btrim(v_codigo)) then
    raise exception 'CODIGO_GRUPO_INVALIDO' using errcode = 'PT403';
  end if;
  if new.email is null or new.email !~ '^[a-z0-9]+([._-][a-z0-9]+)*@prefabsim\.invalid$' then
    raise exception 'USUARIO_INVALIDO' using errcode = 'PT422';
  end if;
  new.raw_user_meta_data := new.raw_user_meta_data - 'codigo_grupo';
  return new;
end;
$$;

-- Después: crea el perfil. El rol SIEMPRE nace como 'alumno', diga lo que diga el navegador.
create function privado.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, display_name, group_label, last_seen_at)
  values (
    new.id,
    split_part(new.email, '@', 1),
    btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'group_label', '')), ''),
    now()
  );
  return new;
end;
$$;

-- El correo interno identifica al usuario; cambiarlo rompería su inicio de sesión.
create function privado.impedir_cambio_correo() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.email is distinct from old.email then
    raise exception 'CORREO_INTERNO_NO_MODIFICABLE';
  end if;
  return new;
end;
$$;

create trigger prefabsim_validar_registro before insert on auth.users
  for each row execute function privado.validar_registro();
create trigger prefabsim_crear_perfil after insert on auth.users
  for each row execute function privado.crear_perfil();
create trigger prefabsim_correo_fijo before update of email on auth.users
  for each row execute function privado.impedir_cambio_correo();

-- ───────────── Guardar un intento (única vía de escritura de puntajes) ─────────────
create function public.registrar_intento(
  p_id uuid, p_level_id int, p_score int, p_duration_seconds int,
  p_breakdown jsonb, p_content_version text
) returns public.level_progress
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := auth.uid();
  v_duenio uuid;
  v_fila  public.level_progress;
begin
  if v_uid is null then
    raise exception 'SIN_SESION' using errcode = '42501';
  end if;

  -- Un envío a la vez por usuario (evita carreras entre pestañas).
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));

  -- Reenvío del mismo intento: se responde con el progreso actual, sin duplicar.
  select user_id into v_duenio from public.attempts where id = p_id;
  if found then
    if v_duenio <> v_uid then
      raise exception 'INTENTO_AJENO' using errcode = '42501';
    end if;
    select * into v_fila from public.level_progress where user_id = v_uid and level_id = p_level_id;
    return v_fila;
  end if;

  -- Límite de frecuencia: 5 por minuto y 100 por día.
  if (select count(*) from public.attempts
       where user_id = v_uid and created_at > now() - interval '1 minute') >= 5
     or (select count(*) from public.attempts
       where user_id = v_uid and created_at > now() - interval '1 day') >= 100 then
    raise exception 'LIMITE_DE_ENVIOS';
  end if;

  insert into public.attempts (id, user_id, level_id, score, rank, duration_seconds, breakdown, content_version)
  values (p_id, v_uid, p_level_id, p_score, privado.rango(p_score), p_duration_seconds,
          coalesce(p_breakdown, '{}'::jsonb), p_content_version);

  insert into public.level_progress as lp
    (user_id, level_id, best_score, best_rank, attempts, first_completed_at, last_played_at, breakdown, content_version)
  values (v_uid, p_level_id, p_score, privado.rango(p_score), 1,
          case when p_score >= 300 then now() end, now(), coalesce(p_breakdown, '{}'::jsonb), p_content_version)
  on conflict (user_id, level_id) do update set
    best_score         = greatest(lp.best_score, excluded.best_score),
    best_rank          = privado.rango(greatest(lp.best_score, excluded.best_score)),
    breakdown          = case when excluded.best_score > lp.best_score then excluded.breakdown else lp.breakdown end,
    attempts           = lp.attempts + 1,
    first_completed_at = coalesce(lp.first_completed_at, excluded.first_completed_at),
    last_played_at     = now(),
    content_version    = excluded.content_version
  returning * into v_fila;

  return v_fila;
end;
$$;

create function public.marcar_acceso() returns void
language sql security definer set search_path = '' as $$
  update public.profiles set last_seen_at = now() where id = auth.uid();
$$;

-- ───────────── Consultas del panel docente ─────────────
create function public.panel_alumnos() returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not privado.es_docente() then
    raise exception 'SOLO_DOCENTE' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', p.id, 'username', p.username, 'display_name', p.display_name,
      'group_label', p.group_label, 'created_at', p.created_at, 'last_seen_at', p.last_seen_at,
      'progreso', coalesce((
        select jsonb_agg(jsonb_build_object(
          'level_id', lp.level_id, 'best_score', lp.best_score, 'best_rank', lp.best_rank,
          'attempts', lp.attempts, 'last_played_at', lp.last_played_at) order by lp.level_id)
        from public.level_progress lp where lp.user_id = p.id), '[]'::jsonb)
    ) order by p.group_label nulls last, p.display_name)
    from public.profiles p where p.role = 'alumno'), '[]'::jsonb);
end;
$$;

-- Tolera desgloses mal formados: el desglose viene del navegador y no es confiable.
create function public.errores_frecuentes(p_level_id int, p_group text default null)
returns table (reactivo text, respuestas bigint, con_error bigint, aprovechamiento numeric)
language plpgsql stable security invoker set search_path = '' as $$
begin
  if not privado.es_docente() then
    raise exception 'SOLO_DOCENTE' using errcode = '42501';
  end if;
  return query
    with datos as (
      select left(r.item ->> 'id', 60) as rid,
             case when jsonb_typeof(r.item -> 'puntos') = 'number' then (r.item ->> 'puntos')::numeric end as pts,
             case when jsonb_typeof(r.item -> 'max') = 'number' then (r.item ->> 'max')::numeric end as mx
      from public.attempts a
      join public.profiles p on p.id = a.user_id and p.role = 'alumno'
      cross join lateral jsonb_array_elements(
        case when jsonb_typeof(a.breakdown -> 'reactivos') = 'array'
             then a.breakdown -> 'reactivos' else '[]'::jsonb end) as r(item)
      where a.level_id = p_level_id and (p_group is null or p.group_label = p_group)
    )
    select d.rid, count(*), count(*) filter (where d.pts < d.mx),
           round(avg(least(greatest(d.pts / d.mx, 0), 1)) * 100, 1)
    from datos d
    where d.rid is not null and d.pts is not null and d.mx > 0
    group by d.rid
    order by 4 asc, 3 desc;
end;
$$;

-- ───────────── Row Level Security ─────────────
alter table public.profiles       enable row level security;
alter table public.level_progress enable row level security;
alter table public.attempts       enable row level security;
alter table public.app_config     enable row level security;

create policy perfiles_leer on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select privado.es_docente()));
create policy perfiles_editar on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy progreso_leer on public.level_progress for select to authenticated
  using (user_id = (select auth.uid()) or (select privado.es_docente()));
create policy intentos_leer on public.attempts for select to authenticated
  using (user_id = (select auth.uid()) or (select privado.es_docente()));
create policy config_leer_publica on public.app_config for select to authenticated
  using (is_public);

-- ───────────── Permisos: se parte de cero y se concede lo mínimo ─────────────
revoke all on public.profiles, public.level_progress, public.attempts, public.app_config
  from public, anon, authenticated;
grant select on public.profiles, public.level_progress, public.attempts, public.app_config to authenticated;
grant update (display_name, group_label) on public.profiles to authenticated;  -- 'role' queda fuera
grant select on public.profiles to service_role;

revoke all on function public.registrar_intento(uuid, int, int, int, jsonb, text) from public, anon;
revoke all on function public.marcar_acceso() from public, anon;
revoke all on function public.panel_alumnos() from public, anon;
revoke all on function public.errores_frecuentes(int, text) from public, anon;
grant execute on function public.registrar_intento(uuid, int, int, int, jsonb, text) to authenticated;
grant execute on function public.marcar_acceso() to authenticated;
grant execute on function public.panel_alumnos() to authenticated;
grant execute on function public.errores_frecuentes(int, text) to authenticated;

revoke all on all functions in schema privado from public, anon, authenticated;
grant usage on schema privado to authenticated;
grant execute on function privado.es_docente() to authenticated;
