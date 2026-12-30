// Un alumno con avance en los niveles 1 a 4 conserva cada dato al aplicar las migraciones nuevas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { crearBase, MIGRACIONES_NUEVAS } from './ayuda/base-local.mjs';

test('aplicar las migraciones del Paso 3 no cambia el progreso guardado', async () => {
  const base = await crearBase({ hasta: MIGRACIONES_NUEVAS });
  const { id } = await base.registrar('avance', { group_label: '3A' });
  for (const [nivel, puntos, version] of [[1, 880, '1.0.0'], [2, 640, 'n02-1.0.0'], [3, 455, 'n03-1.0.0'], [4, 910, 'n04-1.0.0']]) {
    await base.como(id, (tx) => tx.query('select public.registrar_intento($1,$2,$3,$4,$5,$6)', [randomUUID(), nivel, puntos, 700, '{"reactivos":[]}', version]));
  }
  await base.db.query('update public.level_release set released = true where level_id <= 4');
  const foto = async () => JSON.stringify(await Promise.all(['profiles', 'level_progress', 'attempts', 'level_release', 'app_config'].map(async (t) => (await base.db.query(`select to_jsonb(x) as f from public.${t} x order by 1`)).rows)));
  const antes = await foto();
  await base.migrar(MIGRACIONES_NUEVAS);
  assert.equal(await foto(), antes);
  // Y las tablas nuevas ya funcionan para ese mismo alumno.
  await base.como(id, (tx) => tx.query(`insert into public.supplier_cards (user_id, card_id, status) values ($1, 'p05', 'incompleta')`, [id]));
  assert.equal(await foto(), antes);
});
