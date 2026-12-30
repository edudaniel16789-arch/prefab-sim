// Postgres real (PGlite, en memoria) con las migraciones del proyecto aplicadas.
// Imita lo mínimo de Supabase: roles, auth.users y auth.uid().
import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';

const MIGRACIONES = new URL('../../supabase/migrations/', import.meta.url);

/** Primera migración del Paso 3: sirve para probar el antes y el después. */
export const MIGRACIONES_NUEVAS = '20261230000100';

/** `hasta` deja fuera esa migración y las posteriores; después se aplican con migrar(). */
export async function crearBase({ codigo = 'OBRA-PRUEBA', hasta = '9' } = {}) {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin;
    create role service_role nologin bypassrls; create role supabase_auth_admin nologin;
    create schema auth;
    create table auth.users (
      id uuid primary key default gen_random_uuid(),
      email text unique, raw_user_meta_data jsonb default '{}'::jsonb);
    create function auth.uid() returns uuid language sql stable as
      $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role, supabase_auth_admin;
    grant select, insert, update, delete on auth.users to supabase_auth_admin;
    -- Como en Supabase: por omisión TODO se concede; las migraciones deben revocarlo.
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  `);
  const aplicar = async (filtro) => {
    for (const archivo of (await readdir(MIGRACIONES)).filter((a) => a.endsWith('.sql') && filtro(a)).sort()) await db.exec(await readFile(new URL(archivo, MIGRACIONES), 'utf8'));
  };
  await aplicar((a) => a < hasta);
  if (codigo) {
    await db.query(`insert into public.app_config (key, value) values ('codigo_grupo', $1)`, [codigo]);
  }

  /** Ejecuta como un usuario de la API (rol authenticated, o anon si uid es null). */
  const como = (uid, fn) => db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claims', $1, true)`, [uid ? JSON.stringify({ sub: uid }) : '']);
    await tx.exec(`set local role ${uid ? 'authenticated' : 'anon'}`);
    return fn(tx);
  });

  /** Crea una cuenta igual que Supabase Auth: insertando como supabase_auth_admin. */
  const registrar = (usuario, meta = {}) => db.transaction(async (tx) => {
    await tx.exec('set local role supabase_auth_admin');
    const { rows } = await tx.query(
      'insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id, raw_user_meta_data',
      [`${usuario}@prefabsim.invalid`, JSON.stringify({ codigo_grupo: codigo, display_name: usuario, ...meta })]);
    return rows[0];
  });

  return { db, como, registrar, migrar: (desde) => aplicar((a) => a >= desde) };
}
