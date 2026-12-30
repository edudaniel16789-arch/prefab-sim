// Servidor de desarrollo: sirve el juego y simula Supabase en memoria con las
// migraciones reales. Nada sale de esta computadora y todo se borra al detenerlo.
// Uso: npm run dev  →  http://localhost:8080
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearBase } from '../tests/ayuda/base-local.mjs';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const PUERTO = Number(process.env.PORT ?? 8080);
// Cuentas de prueba: solo existen en esta simulación local.
const CODIGO = 'SIMULADOR';
const CLAVE_DEMO = 'prueba-local-1';

const base = await crearBase({ codigo: CODIGO });
const claves = new Map(); // id → { sal, hash }
const renovaciones = new Map(); // refresh_token → id

const guardarClave = (id, texto) => {
  const sal = randomBytes(16);
  claves.set(id, { sal, hash: scryptSync(texto, sal, 32) });
};
const claveCorrecta = (id, texto) => {
  const c = claves.get(id);
  return Boolean(c) && timingSafeEqual(c.hash, scryptSync(String(texto), c.sal, 32));
};
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const usuarioDe = async (id) => ({ id, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() });
async function sesion(id) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const refresh_token = randomUUID();
  renovaciones.set(refresh_token, id);
  return { access_token: `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: id, exp, role: 'authenticated' })}.local`,
    token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token, user: await usuarioDe(id) };
}
const uidDe = (req) => {
  try {
    const { sub, exp } = JSON.parse(Buffer.from(req.headers.authorization.split('.')[1], 'base64url'));
    return exp * 1000 > Date.now() ? sub : null;
  } catch { return null; }
};

async function auth(ruta, url, req, cuerpo) {
  if (ruta === 'signup') {
    if ((cuerpo.password ?? '').length < 8) return [422, { code: 422, error_code: 'weak_password', msg: 'Password should be at least 8 characters.' }];
    const existe = await base.db.query('select 1 from auth.users where email = $1', [cuerpo.email]);
    if (existe.rows.length) return [422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered' }];
    try {
      const { id } = await base.registrar(cuerpo.email.split('@')[0], { codigo_grupo: '', ...cuerpo.data });
      guardarClave(id, cuerpo.password);
      return [200, await sesion(id)];
    } catch (e) {
      if (/^PT\d{3}$/.test(e.code)) return [Number(e.code.slice(2)), { code: e.code, message: e.message }]; // igual que Supabase Auth
      return [500, { code: 500, error_code: 'unexpected_failure', msg: 'Database error saving new user' }]; }
  }
  if (ruta === 'token') {
    if (url.searchParams.get('grant_type') === 'refresh_token') {
      const id = renovaciones.get(cuerpo.refresh_token);
      return id ? [200, await sesion(id)] : [400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token' }];
    }
    const { rows } = await base.db.query('select id from auth.users where email = $1', [cuerpo.email]);
    return rows[0] && claveCorrecta(rows[0].id, cuerpo.password) ? [200, await sesion(rows[0].id)]
      : [400, { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' }];
  }
  if (ruta === 'logout') return [204];
  const id = uidDe(req);
  if (!id) return [401, { code: 401, msg: 'no session' }];
  if (ruta === 'user' && req.method === 'PUT') guardarClave(id, cuerpo.password);
  return [200, await usuarioDe(id)];
}

const RPC = {
  registrar_intento: ['select to_json(r) as v from public.registrar_intento($1,$2,$3,$4,$5,$6) r',
    (c) => [c.p_id, c.p_level_id, c.p_score, c.p_duration_seconds, JSON.stringify(c.p_breakdown), c.p_content_version]],
  marcar_acceso: ['select public.marcar_acceso()', () => []],
  panel_alumnos: ['select public.panel_alumnos() as v', () => []],
  panel_fichas: ['select public.panel_fichas() as v', () => []],
  errores_frecuentes: [`select coalesce(json_agg(r), '[]') as v from public.errores_frecuentes($1,$2) r`, (c) => [c.p_level_id, c.p_group]],
};
async function rest(ruta, url, req, cuerpo) {
  try {
    return await base.como(uidDe(req), async (tx) => {
      if (ruta.startsWith('rpc/')) {
        const [sql, args] = RPC[ruta.slice(4)];
        const { rows } = await tx.query(sql, args(cuerpo));
        return rows[0].v === undefined ? [204] : [200, rows[0].v];
      }
      if (ruta === 'level_release' && req.method === 'PATCH') {
        const { rows } = await tx.query('update public.level_release set released = $1 where level_id = $2 returning *',
          [cuerpo.released, url.searchParams.get('level_id').slice(3)]);
        return [200, rows];
      }
      if (ruta === 'supplier_cards' && req.method === 'POST') {
        await tx.query(`insert into public.supplier_cards (user_id, card_id, status) values ($1, $2, $3)
          on conflict (user_id, card_id) do update set user_id = excluded.user_id, card_id = excluded.card_id, status = excluded.status`,
        [cuerpo.user_id, cuerpo.card_id, cuerpo.status]);
        return [201];
      }
      if (!/^\w+$/.test(ruta) || req.method !== 'GET') return [405, { message: 'no simulado' }];
      const filtros = [...url.searchParams].filter(([k, v]) => /^\w+$/.test(k) && v.startsWith('eq.'));
      const donde = filtros.map(([k], i) => `${k}::text = $${i + 1}`).join(' and ') || 'true';
      const { rows } = await tx.query(`select coalesce(json_agg(t), '[]') as v from (select * from public.${ruta} where ${donde}) t`,
        filtros.map(([, v]) => v.slice(3)));
      return [200, rows[0].v];
    });
  } catch (e) {
    return [e.code === '42501' ? 403 : 400, { code: e.code, message: e.message, details: null, hint: null }];
  }
}

// Imita supabase/functions/restablecer-contrasena.
async function funcion(req, { user_id, password }) {
  const rol = async (id) => (await base.db.query('select role from public.profiles where id = $1', [id])).rows[0]?.role;
  if (await rol(uidDe(req)) !== 'docente') return [403, { error: 'Solo el docente puede hacer esto.' }];
  if (typeof password !== 'string' || password.length < 8) return [400, { error: 'La contraseña debe tener entre 8 y 72 caracteres.' }];
  if (await rol(user_id) !== 'alumno') return [404, { error: 'No se encontró al alumno.' }];
  guardarClave(user_id, password);
  return [200, { ok: true }];
}

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const PUBLICO = ['index.html', 'css', 'js', 'levels'];
async function archivo(ruta) {
  if (ruta === '/js/config.js') return [`export const SUPABASE_URL = location.origin;\nexport const SUPABASE_ANON_KEY = 'local';\n`, '.js'];
  const relativa = normalize(ruta === '/' ? 'index.html' : ruta.slice(1));
  if (!PUBLICO.includes(relativa.split(sep)[0])) throw new Error('fuera del sitio');
  return [await readFile(join(RAIZ, relativa)), extname(relativa)];
}

async function sembrar() {
  const alta = async (usuario, nombre, grupo) => {
    const { id } = await base.registrar(usuario, { display_name: nombre, group_label: grupo });
    guardarClave(id, CLAVE_DEMO);
    return id;
  };
  await base.db.query(`update public.profiles set role = 'docente' where id = $1`, [await alta('profe.demo', 'Docente de prueba', '')]);
  const intento = (id, score, puntos) => base.como(id, (tx) => tx.query(...[RPC.registrar_intento[0],
    [randomUUID(), 1, score, 900, JSON.stringify({ reactivos: puntos.map((p, i) => ({ id: `2-${i + 1}`, puntos: p, max: 50 })) }), '1.0.0']]));
  const ana = await alta('ana.demo', 'Ana Núñez (prueba)', '3A');
  await intento(ana, 480, [50, 0, 30, 50, 0]);
  await intento(ana, 905, [50, 50, 50, 50, 30]);
  await intento(await alta('beto.demo', '=Beto Peña (prueba)', '3B'), 640, [50, 30, 0, 50, 15]);
  await alta('carla.demo', 'Carla Íñiguez (prueba)', '3B');
  // Alumno con el Mundo 1 terminado: sirve para comprobar que nada cambia al agregar niveles.
  const dario = await alta('dario.demo', 'Darío Muñoz (prueba)', '3A');
  for (const [nivel, puntos, version] of [[1, 880, '1.0.0'], [2, 640, 'n02-1.0.0'], [3, 455, 'n03-1.0.0'], [4, 910, 'n04-1.0.0']]) {
    await base.como(dario, (tx) => tx.query(RPC.registrar_intento[0], [randomUUID(), nivel, puntos, 800, '{"reactivos":[]}', version]));
  }
}
await sembrar();

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const responder = (estado, cuerpo, tipo = 'application/json') => {
    res.writeHead(estado, { 'Content-Type': `${tipo}; charset=utf-8`, 'Cache-Control': 'no-store' });
    res.end(cuerpo === undefined ? undefined : typeof cuerpo === 'string' || Buffer.isBuffer(cuerpo) ? cuerpo : JSON.stringify(cuerpo));
  };
  try {
    const partes = [];
    for await (const p of req) partes.push(p);
    const cuerpo = partes.length ? JSON.parse(Buffer.concat(partes)) : {};
    const [, api, ruta] = url.pathname.match(/^\/(auth|rest|functions)\/v1\/(.+)$/) ?? [];
    if (api === 'auth') return responder(...await auth(ruta, url, req, cuerpo));
    if (api === 'rest') return responder(...await rest(ruta, url, req, cuerpo));
    if (api === 'functions') return responder(...await funcion(req, cuerpo));
    const [contenido, ext] = await archivo(decodeURIComponent(url.pathname));
    return responder(200, contenido, TIPOS[ext] ?? 'application/octet-stream');
  } catch (e) {
    return responder(e.code === 'ENOENT' || e.message === 'fuera del sitio' ? 404 : 500, { message: 'No encontrado' });
  }
}).listen(PUERTO, '127.0.0.1', () => console.log(`PREFAB-SIM local en http://localhost:${PUERTO} (código de grupo: ${CODIGO})`));
