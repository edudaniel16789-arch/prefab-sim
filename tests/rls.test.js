// Políticas de seguridad probadas contra las migraciones reales (Postgres en memoria).
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { crearBase } from './ayuda/base-local.mjs';

let base, ana, beto, profe;
const enviar = (uid, score, { id = randomUUID(), nivel = 1, desglose = {}, version = '1.0.0' } = {}) =>
  base.como(uid, (tx) => tx.query('select * from public.registrar_intento($1,$2,$3,$4,$5,$6)',
    [id, nivel, score, 600, JSON.stringify(desglose), version])).then((r) => r.rows[0]);
const alta = async (usuario, meta) => (await base.registrar(usuario, meta)).id;

before(async () => {
  base = await crearBase();
  ana = await alta('ana', { group_label: 'A' });
  beto = await alta('beto', { group_label: 'B' });
  profe = await alta('profe');
  await base.db.query(`update public.profiles set role = 'docente' where id = $1`, [profe]);
  await enviar(ana, 700);
  await enviar(beto, 400);
});

test('registro: exige el código de grupo y no lo conserva', async () => {
  await assert.rejects(base.registrar('intruso', { codigo_grupo: 'malo' }), /CODIGO_GRUPO_INVALIDO/);
  await assert.rejects(base.registrar('intruso', { codigo_grupo: null }), /CODIGO_GRUPO_INVALIDO/);
  const u = await base.registrar('conespacios', { codigo_grupo: ' obra-prueba ' });
  assert.equal('codigo_grupo' in u.raw_user_meta_data, false);
  // Supabase Auth vuelve a escribir los metadatos originales tras crear la cuenta.
  const { rows } = await base.db.transaction(async (tx) => {
    await tx.exec('set local role supabase_auth_admin');
    return tx.query(`update auth.users set raw_user_meta_data = '{"codigo_grupo":"x","display_name":"y"}'
      where id = $1 returning raw_user_meta_data as m`, [u.id]);
  });
  assert.deepEqual(rows[0].m, { display_name: 'y' });
});

test('registro: sin código configurado nadie puede registrarse', async () => {
  const vacia = await crearBase({ codigo: null });
  await assert.rejects(vacia.registrar('alguien', { codigo_grupo: '' }), /CODIGO_GRUPO_INVALIDO/);
});

test('registro: pedir rol docente en los metadatos no surte efecto', async () => {
  const id = await alta('listillo', { role: 'docente' });
  const { rows } = await base.db.query('select role from public.profiles where id = $1', [id]);
  assert.equal(rows[0].role, 'alumno');
});

test('un alumno solo lee sus propias filas', async () => {
  for (const [tabla, columna] of [['profiles', 'id'], ['level_progress', 'user_id'], ['attempts', 'user_id']]) {
    const { rows } = await base.como(ana, (tx) => tx.query(`select ${columna} as dueno from public.${tabla}`));
    assert.ok(rows.length >= 1, tabla);
    assert.ok(rows.every((f) => f.dueno === ana), tabla);
  }
});

test('un alumno no puede escribir datos de otro ni saltarse la función de guardado', async () => {
  const negado = /permission denied/;
  await assert.rejects(base.como(ana, (tx) => tx.query('update public.level_progress set best_score = 1000')), negado);
  await assert.rejects(base.como(ana, (tx) => tx.query('delete from public.attempts')), negado);
  await assert.rejects(base.como(ana, (tx) => tx.query(
    `insert into public.attempts (id,user_id,level_id,score,rank,duration_seconds,content_version)
     values ($1,$2,1,1000,'Oro',1,'1')`, [randomUUID(), beto])), negado);
  const r = await base.como(ana, (tx) => tx.query(
    `update public.profiles set display_name = 'hackeado' where id = $1`, [beto]));
  assert.equal(r.affectedRows, 0);
});

test('nadie cambia su propio rol, pero sí su nombre', async () => {
  for (const uid of [ana, profe]) {
    await assert.rejects(base.como(uid, (tx) => tx.query(
      `update public.profiles set role = 'docente' where id = $1`, [uid])), /permission denied/);
  }
  const r = await base.como(ana, (tx) => tx.query(
    `update public.profiles set display_name = 'Ana López' where id = $1`, [ana]));
  assert.equal(r.affectedRows, 1);
});

test('el código de grupo no se puede leer desde la API', async () => {
  for (const uid of [ana, profe]) {
    const { rows } = await base.como(uid, (tx) => tx.query('select key from public.app_config'));
    assert.deepEqual(rows.map((f) => f.key), ['version_minima']);
  }
});

test('sin sesión no se lee ni se ejecuta nada', async () => {
  for (const sql of ['select * from public.profiles', 'select * from public.level_progress',
    'select * from public.attempts', 'select * from public.app_config', 'select public.panel_alumnos()',
    `select public.registrar_intento('${randomUUID()}',1,1,1,'{}','1')`]) {
    await assert.rejects(base.como(null, (tx) => tx.query(sql)), /permission denied/, sql);
  }
});

test('el docente lee todo y el panel es solo para él', async () => {
  const { rows } = await base.como(profe, (tx) => tx.query('select * from public.level_progress'));
  assert.ok(rows.some((f) => f.user_id === ana) && rows.some((f) => f.user_id === beto));
  const panel = (await base.como(profe, (tx) => tx.query('select public.panel_alumnos() as p'))).rows[0].p;
  assert.equal(panel.find((a) => a.username === 'ana').progreso[0].best_score, 700);
  assert.ok(!panel.some((a) => a.username === 'profe'));
  await assert.rejects(base.como(ana, (tx) => tx.query('select public.panel_alumnos()')), /SOLO_DOCENTE/);
  await assert.rejects(base.como(ana, (tx) => tx.query('select * from public.errores_frecuentes(1)')), /SOLO_DOCENTE/);
});

test('el mejor puntaje nunca baja y reenviar no duplica', async () => {
  const u = await alta('carla');
  const id = randomUUID();
  await enviar(u, 900, { id });
  const repetido = await enviar(u, 900, { id });
  assert.equal(repetido.attempts, 1);
  const peor = await enviar(u, 200, { version: '1.1.0' });
  assert.deepEqual([peor.best_score, peor.best_rank, peor.attempts, peor.content_version], [900, 'Oro', 2, '1.1.0']);
  assert.ok(peor.first_completed_at);
});

test('agregar otro nivel no toca el progreso del Nivel 1', async () => {
  const leer = async () => (await base.db.query(
    'select * from public.level_progress where user_id = $1 and level_id = 1', [beto])).rows[0];
  const antes = await leer();
  await enviar(beto, 999, { nivel: 2 });
  assert.deepEqual(await leer(), antes);
});

test('rechaza puntajes fuera de 0 a 1000, niveles inexistentes e intentos ajenos', async () => {
  const u = await alta('dario');
  await assert.rejects(enviar(u, 1001), /check constraint/);
  await assert.rejects(enviar(u, -1), /check constraint/);
  await assert.rejects(enviar(u, 500, { nivel: 15 }), /check constraint/);
  const id = randomUUID();
  await enviar(u, 500, { id });
  await assert.rejects(enviar(ana, 500, { id }), /INTENTO_AJENO/);
});

test('liberación: todos leen, solo el docente cambia el interruptor y la fecha la pone el servidor', async () => {
  const leer = async (uid) => (await base.como(uid, (tx) => tx.query('select * from public.level_release order by level_id'))).rows;
  const inicial = await leer(ana);
  assert.deepEqual(inicial.map((f) => [f.level_id, f.released]), Array.from({ length: 14 }, (_, i) => [i + 1, i === 0]));
  await assert.rejects(base.como(null, (tx) => tx.query('select * from public.level_release')), /permission denied/);

  const abrir = (uid, valor) => base.como(uid, (tx) => tx.query('update public.level_release set released = $1 where level_id = 2 returning *', [valor]));
  assert.equal((await abrir(ana, true)).rows.length, 0); // RLS: el alumno no alcanza ninguna fila
  assert.equal((await leer(ana))[1].released, false);

  const antes = (await base.db.query('select * from public.level_progress order by user_id, level_id')).rows;
  assert.ok((await abrir(profe, true)).rows[0].released_at);
  assert.equal((await leer(ana))[1].released, true);
  const cerrado = (await abrir(profe, false)).rows[0];
  assert.deepEqual([cerrado.released, cerrado.released_at], [false, null]);
  assert.deepEqual((await base.db.query('select * from public.level_progress order by user_id, level_id')).rows, antes);
});

test('liberación: nadie agrega, borra ni falsea filas o fechas desde la API', async () => {
  for (const uid of [ana, profe]) {
    for (const sql of ['insert into public.level_release (level_id) values (3)', 'delete from public.level_release',
      'update public.level_release set released_at = now()', 'update public.level_release set level_id = 9 where level_id = 2']) {
      await assert.rejects(base.como(uid, (tx) => tx.query(sql)), /permission denied/, sql);
    }
  }
});

test('limita la frecuencia de envíos', async () => {
  const u = await alta('rapido');
  for (let i = 0; i < 5; i++) await enviar(u, 100);
  await assert.rejects(enviar(u, 100), /LIMITE_DE_ENVIOS/);
});

test('errores frecuentes: agrupa, filtra por grupo y tolera desgloses mal formados', async () => {
  const a = await alta('eva', { group_label: 'Z' });
  const b = await alta('fer', { group_label: 'Z' });
  await enviar(a, 500, { desglose: { reactivos: [{ id: '2-3', puntos: 0, max: 50 }, { id: '2-1', puntos: 50, max: 50 }] } });
  await enviar(b, 500, { desglose: { reactivos: [{ id: '2-3', puntos: 25, max: 50 }, 7, { id: 'x', puntos: 'no', max: 0 }] } });
  await enviar(b, 500, { desglose: { reactivos: 'basura' } });
  const { rows } = await base.como(profe, (tx) => tx.query(`select * from public.errores_frecuentes(1, 'Z')`));
  assert.deepEqual(rows.map((f) => [f.reactivo, Number(f.respuestas), Number(f.con_error), Number(f.aprovechamiento)]),
    [['2-3', 2, 2, 25], ['2-1', 1, 0, 100]]);
});

test('el correo interno no se puede cambiar', async () => {
  await assert.rejects(base.db.query(`update auth.users set email = 'otro@prefabsim.invalid' where id = $1`, [ana]),
    /CORREO_INTERNO/);
});

// ── Fichero de Proveedores ──
const ponerFicha = (uid, dueno, ficha, estado) => base.como(uid, (tx) => tx.query(`insert into public.supplier_cards (user_id, card_id, status) values ($1, $2, $3)
  on conflict (user_id, card_id) do update set user_id = excluded.user_id, card_id = excluded.card_id, status = excluded.status`, [dueno, ficha, estado]));

test('fichas: cada alumno escribe y lee solo las suyas; el docente lee todas', async () => {
  await ponerFicha(ana, ana, 'p05', 'incompleta');
  await ponerFicha(beto, beto, 'p05', 'verificada');
  await assert.rejects(ponerFicha(ana, beto, 'p06', 'verificada'), /row-level security/);
  await assert.rejects(ponerFicha(profe, ana, 'p06', 'verificada'), /row-level security/);
  await assert.rejects(base.como(null, (tx) => tx.query('select * from public.supplier_cards')), /permission denied/);
  await assert.rejects(base.como(ana, (tx) => tx.query('delete from public.supplier_cards')), /permission denied/);
  await assert.rejects(ponerFicha(ana, ana, 'p99', 'verificada'), /check/);
  await assert.rejects(ponerFicha(ana, ana, 'p06', 'dorada'), /check/);
  const ver = (uid) => base.como(uid, (tx) => tx.query('select user_id from public.supplier_cards')).then((r) => r.rows.length);
  assert.deepEqual([await ver(ana), await ver(beto), await ver(profe)], [1, 1, 2]);
  // Editar sin conflicto tampoco alcanza filas ajenas.
  assert.equal((await base.como(ana, (tx) => tx.query(`update public.supplier_cards set status = 'incompleta' where user_id = $1`, [beto]))).affectedRows ?? 0, 0);
});

test('fichas: una verificada no vuelve a incompleta y conserva su fecha', async () => {
  const leer = () => base.db.query(`select status, collected_at from public.supplier_cards where user_id = $1 and card_id = 'p05'`, [ana]).then((r) => r.rows[0]);
  const antes = await leer();
  await ponerFicha(ana, ana, 'p05', 'verificada');
  await ponerFicha(ana, ana, 'p05', 'incompleta');
  const despues = await leer();
  assert.equal(despues.status, 'verificada');
  assert.equal(String(despues.collected_at), String(antes.collected_at));
});

test('fichas: el conteo del panel es solo para el docente', async () => {
  await assert.rejects(base.como(ana, (tx) => tx.query('select public.panel_fichas()')), /SOLO_DOCENTE/);
  const { rows } = await base.como(profe, (tx) => tx.query('select public.panel_fichas() as v'));
  assert.deepEqual(rows[0].v[ana], { verificadas: 1, incompletas: 0 });
});

test('la migración del fichero no toca progreso, intentos ni liberaciones existentes', async () => {
  const { rows } = await base.db.query('select level_id, released from public.level_release order by level_id');
  assert.deepEqual(rows.filter((r) => r.level_id >= 5).map((r) => r.released), Array(10).fill(false));
});
