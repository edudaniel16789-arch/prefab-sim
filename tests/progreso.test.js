// Caché local y sincronización: sin red no se pierde nada y nada se duplica.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearProgreso, fusionar } from '../js/core/progreso.js';

const almacenNuevo = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};
const intento = (id, score, level_id = 1) => ({ id, level_id, score, breakdown: { id }, content_version: '1.0.0', jugado_en: 'hoy' });

/** Servidor simulado con las mismas reglas que registrar_intento. */
function servidor() {
  const s = { red: true, limite: false, vistos: new Map(), filas: {} };
  s.enviar = async (i) => {
    if (!s.red || s.limite) return { estado: 'reintentar' };
    if (i.score > 1000) return { estado: 'rechazado' };
    if (!s.vistos.has(i.id)) {
      s.vistos.set(i.id, i);
      const f = s.filas[i.level_id];
      s.filas[i.level_id] = { level_id: i.level_id, best_score: Math.max(f?.best_score ?? 0, i.score), attempts: (f?.attempts ?? 0) + 1 };
    }
    return { estado: 'ok', fila: s.filas[i.level_id] };
  };
  s.descargar = async () => (s.red ? Object.values(s.filas) : null);
  return s;
}
const armar = (uid = 'u1', almacen = almacenNuevo(), s = servidor()) =>
  ({ s, almacen, p: crearProgreso({ uid, almacen, enviar: s.enviar, descargar: s.descargar }) });

test('sin red guarda en local y al reconectar envía una sola vez', async () => {
  const { s, p } = armar();
  s.red = false;
  assert.equal(await p.guardarIntento(intento('a', 700)), false);
  assert.equal(await p.guardarIntento(intento('b', 400)), false);
  assert.equal(p.niveles()[1].best_score, 700);
  assert.equal(p.niveles()[1].attempts, 2);
  s.red = true;
  await Promise.all([p.sincronizar(), p.sincronizar()]);
  assert.equal(p.pendientes(), 0);
  assert.deepEqual(s.filas[1], { level_id: 1, best_score: 700, attempts: 2 });
});

test('si se pierde la respuesta del servidor, el reenvío no duplica', async () => {
  const { s, p } = armar();
  const real = s.enviar;
  let primera = true;
  const q = crearProgreso({ uid: 'u2', almacen: almacenNuevo(), descargar: s.descargar,
    enviar: async (i) => { const r = await real(i); if (primera) { primera = false; return { estado: 'reintentar' }; } return r; } });
  assert.equal(await q.guardarIntento(intento('a', 500)), false);
  await q.sincronizar();
  assert.equal(s.filas[1].attempts, 1);
  assert.ok(p);
});

test('un puntaje local menor no baja el del servidor', () => {
  const f = fusionar([{ level_id: 1, best_score: 900, best_rank: 'Oro', breakdown: { id: 'x' }, attempts: 3 }], [intento('a', 200)])[1];
  assert.deepEqual([f.best_score, f.best_rank, f.breakdown.id, f.attempts], [900, 'Oro', 'x', 4]);
});

test('el límite de frecuencia conserva la cola; un dato inválido no la atasca', async () => {
  const { s, p } = armar();
  s.limite = true;
  await p.guardarIntento(intento('a', 500));
  assert.equal(p.pendientes(), 1);
  s.limite = false;
  await p.guardarIntento(intento('malo', 5000));
  await p.guardarIntento(intento('c', 600, 2));
  assert.equal(p.pendientes(), 0);
  assert.equal(s.vistos.has('malo'), false);
  assert.equal(p.niveles()[2].best_score, 600);
});

test('dos usuarios en el mismo equipo no comparten datos', async () => {
  const { almacen, s, p } = armar();
  s.red = false;
  await p.guardarIntento(intento('a', 800));
  p.partida.guardar(1, { paso: 3 });
  const otro = armar('u9', almacen).p;
  assert.deepEqual([otro.niveles(), otro.pendientes(), otro.partida.leer(1)], [{}, 0, null]);
  assert.equal(p.partida.leer(1).paso, 3);
});
