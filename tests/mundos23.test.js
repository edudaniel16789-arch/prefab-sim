// Niveles 5 a 14: resultados del documento, puntos, contenido, fichero, insignias y mecánicas nuevas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NIVELES, insignias, rangoFinal, estadoNivel } from '../levels/config.js';
import { FICHAS, CAMPOS, revisarFicha } from '../levels/fichas.js';
import { maximo, puntosDe } from '../levels/comunes.js';
import { FASES, eficiencia, resumir } from '../js/core/puntuacion.js';
import { crearFichero, mejorEstado } from '../js/core/fichero.js';
import * as ev from '../js/core/evaluacion.js';
import { ESCENAS } from '../js/core/escenas.js';

const modulos = await Promise.all(NIVELES.filter((n) => n.id >= 5 && n.cargar).map((n) => n.cargar()));
const cerca = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const suma = (l, k) => l.reduce((t, x) => t + x[k], 0);
const de = (m, tipo) => m.default.pasos.filter((p) => p.tipo === tipo);

test('cálculos: el valor del documento se acepta con ±2 % o como entero exacto', () => {
  for (const m of modulos) {
    const lista = de(m, 'numerico').map((p) => p.datos);
    assert.equal(lista.length, 5);
    lista.forEach((d, i) => {
      const id = `${m.default.id}/${d.id}`;
      if (d.entero) assert.equal(d.esperado, m.PRUEBAS[i], id);
      else {
        assert.ok(ev.dentroDeTolerancia(m.PRUEBAS[i], d.esperado), `${id}: ${d.esperado}`);
        assert.ok(!ev.dentroDeTolerancia(d.esperado * 1.021, d.esperado) && !ev.dentroDeTolerancia(d.esperado * 0.979, d.esperado), id);
      }
      assert.ok(d.unidades.includes(d.unidad) && d.solucion.length && d.lectura && d.max === 50, id);
      for (const x of d.diagnosticos) assert.ok(d.entero ? x.valor !== d.esperado : !ev.dentroDeTolerancia(x.valor, d.esperado), `${id}: ${x.valor}`);
    });
  }
});

test('cada nivel reparte 200, 250, 250 y 200 puntos y jugar perfecto da 1,000', () => {
  for (const { default: n } of modulos) {
    for (const f of FASES.filter((x) => x.id !== 'eficiencia')) assert.equal(suma(n.pasos.filter((p) => p.fase === f.id), 'puntos'), f.max, `${n.id} ${f.id}`);
    assert.equal(n.objetivoMin, NIVELES[n.id - 1].jefe ? 20 : 15);
    const mejores = n.pasos.filter((p) => p.tipo === 'decision').map((p) => p.datos.opciones.find((o) => o.nivel === 'mejor').efecto);
    const dias = n.indicadores.tiempo + mejores.reduce((t, e) => t + (e.tiempo ?? 0), 0);
    assert.ok(dias <= n.plazoMaximo, `nivel ${n.id}: ${dias} días`);
    const e = eficiencia({ segundos: n.objetivoMin * 60, objetivoMin: n.objetivoMin, costoBase: n.costoBase, pistas: 0, errores: 0, presupuesto: n.costoBase + mejores.reduce((t, x) => t + (x.presupuesto ?? 0), 0) });
    assert.equal(resumir(n.pasos.map((p) => ({ fase: p.fase, puntos: p.puntos, max: p.puntos })), e).total, 1000, `nivel ${n.id}`);
    const peor = eficiencia({ segundos: 1e6, objetivoMin: 15, presupuesto: n.costoBase * 9, costoBase: n.costoBase, pistas: 3, errores: 99 });
    assert.equal(resumir(n.pasos.map((p) => ({ fase: p.fase, puntos: -5, max: p.puntos })), peor).total, 0);
    assert.equal(resumir(n.pasos.map((p) => ({ fase: p.fase, puntos: 1e6, max: p.puntos })), { tiempo: 1e6, presupuesto: 1e6, precision: 1e6 }).total, 1000);
  }
});

test('contenido completo: respuestas, escenas, pistas, nombres de reactivos sin repetir y versiones', () => {
  for (const { default: n } of modulos) {
    const fila = NIVELES[n.id - 1];
    assert.equal(fila.version, n.version);
    assert.match(n.version, new RegExp(`^n${String(n.id).padStart(2, '0')}-\\d+\\.\\d+\\.\\d+$`));
    assert.equal(Boolean(fila.jefe), Boolean(n.jefe));
    assert.ok(n.contrato.aviso.includes('supuestos didácticos') && n.cierre.frase && n.cierre.reflexion && n.cierre.tablas.length >= 2);
    assert.deepEqual(n.pasos.map((p) => p.fase), [...n.pasos].sort((a, b) => FASES.findIndex((f) => f.id === a.fase) - FASES.findIndex((f) => f.id === b.fase)).map((p) => p.fase));
    const ids = [];
    for (const p of n.pasos) {
      const d = p.datos;
      assert.ok(p.pistas[0] && typeof p.montar === 'function' && p.puntos === maximo(p.tipo, d), p.titulo);
      if (p.tipo === 'preguntas') for (const c of d.casos) { ids.push(`${d.prefijo}-${c.id}`); assert.ok((c.opciones ?? d.opciones).some((o) => o.id === c.correcta) && c.porque); }
      else if (p.tipo === 'emparejar') {
        for (const e of d.elementos) { ids.push(`${d.prefijo}-${e.id}`); assert.ok(e.acepta.every((a) => d.etiquetas.some((t) => t.id === a)), e.id); }
        assert.ok(d.etiquetas.length >= d.elementos.length);
      } else if (p.tipo === 'clasificar') for (const t of d.tarjetas) { ids.push(`${d.prefijo}-${t.id}`); assert.ok(d.zonas.some((z) => z.id === t.zona)); }
      else if (p.tipo === 'formulario') {
        const mejor = Object.fromEntries(d.campos.map((c) => [c.id, c.opciones.reduce((a, b) => (puntosDe(b, {}) > puntosDe(a, {}) ? b : a)).id]));
        for (const c of d.campos) { ids.push(`${d.prefijo}-${c.id}`); assert.equal(Math.max(...c.opciones.map((o) => puntosDe(o, mejor))), c.max, `${n.id} ${c.id}`); assert.ok(c.opciones.every((o) => o.porque)); }
      } else if (p.tipo === 'tabla') {
        const celdas = d.filas.flatMap((f) => f.celdas).filter((x) => x.id).map((x) => x.id);
        assert.deepEqual([...celdas].sort(), d.campos.map((c) => c.id).sort());
        for (const c of d.campos) { ids.push(`${d.prefijo}-${c.id}`); assert.ok(Number.isFinite(c.esperado) && (!c.entero || Number.isInteger(c.esperado))); }
      } else if (p.tipo === 'senalar') { ids.push(d.id); assert.ok(d.elementos.some((e) => e.correcto) && d.elementos.every((e) => e.porque)); }
      else if (p.tipo === 'decision') {
        ids.push(d.id);
        assert.deepEqual(d.opciones.map((o) => o.nivel), ['mejor', 'media', 'mala']);
        for (const o of d.opciones) assert.ok(ESCENAS.includes(o.escena) && o.consecuencia && o.porque && Object.keys(o.efecto).length, o.texto);
      } else if (d.id) ids.push(d.id);
    }
    assert.equal(new Set(ids).size, ids.length, `nivel ${n.id}: reactivos repetidos`);
    for (const id of ids) assert.ok(n.reactivos[id], `${n.id} ${id}`);
  }
});

test('evaluadores: señalar, compra, clima, muro modulado y eslinga', () => {
  const el = [{ id: 'a', correcto: true }, { id: 'b', correcto: true }, { id: 'c', correcto: false }];
  assert.deepEqual([['a', 'b'], ['a'], ['a', 'c'], ['a', 'b', 'c'], ['c'], []].map((m) => ev.evaluarSenalado(new Set(m), el).fraccion), [1, 0.5, 0, 0.5, 0, 0]);
  const pintura = { envases: [{ id: 'c', cantidad: 19 }, { id: 'g', cantidad: 4 }], necesita: 25, recomendado: 27 };
  assert.deepEqual([{ c: 1, g: 2 }, { c: 2 }, { c: 1, g: 1 }].map((x) => ev.evaluarCompra(x, pintura).fraccion), [1, 0.5, 0]);
  const base = { Ta: 38, Tc: 35, HR: 0.25, V: 15 };
  cerca(ev.evaporacion(base), 1.39, 0.006); cerca(ev.evaporacion({ ...base, V: 4, Tc: 30 }), 0.40, 0.005);
  cerca(ev.evaporacion({ ...base, V: 4 }), 0.58, 0.005); cerca(ev.evaporacion({ ...base, Tc: 30 }), 0.96, 0.005);
  const m = { largo: 409, junta: 1, entero: 40, medio: 19.5, mediosMax: 4 };
  const llena = Array(10).fill(40);
  const alterna = [19.5, ...Array(9).fill(40), 19.5];
  const res = (f) => { const r = ev.evaluarModulacion(f, m); return [r.cuatrapeo, r.cortes]; };
  assert.deepEqual(res([llena, alterna, llena]), [1, 1]);
  assert.deepEqual(res([alterna, llena, alterna]), [1, 1]);
  assert.deepEqual(res([llena, llena, llena]), [0, 1]);
  assert.deepEqual(res([llena, alterna, [40]]), [0.5, 0]);
  assert.deepEqual(res([[], [], []]), [0, 0]);
  cerca(ev.tensionEslinga({ peso: 2.07, factor: 1.5, ramales: 2, angulo: 60 }), 1.80, 0.01);
  cerca(ev.tensionEslinga({ peso: 2.07, factor: 1.5, ramales: 2, angulo: 30 }), 3.11, 0.01);
  assert.equal(ev.leerNumero('−16.1'), -16.1);
  assert.ok(ev.dentroDeTolerancia(-16.1, -16.13) && !ev.dentroDeTolerancia(16.1, -16.13));
});

test('nivel 5: absorciones del ensayo y una sola pieza fuera', () => {
  const n5 = modulos[0];
  assert.deepEqual(n5.calcular().absorciones.map((a) => a.toFixed(2)), ['0.30', '0.40', '0.45', '1.20', '0.35']);
  assert.deepEqual(de(n5, 'senalar')[0].datos.elementos.filter((e) => e.correcto).map((e) => e.id), ['p4']);
});

test('fichas: una por nivel, ficticias, con uno o dos problemas', () => {
  assert.deepEqual(FICHAS.map((f) => f.id), ['p05', 'p06', 'p07', 'p08', 'p09', 'p10', 'p11', 'p12', 'p13', 'p14']);
  for (const f of FICHAS) {
    const malos = Object.keys(f.falla);
    assert.ok(malos.length >= 1 && malos.length <= 2 && malos.every((c) => CAMPOS.some((x) => x.id === c)), f.id);
    for (const c of CAMPOS) assert.ok(f.valores[c.id], `${f.id} ${c.id}`);
    assert.match(f.valores.empresa, /Proveedor de Práctica/);
    assert.equal(revisarFicha(f, new Set(malos)).estado, 'verificada');
    assert.equal(revisarFicha(f, new Set(CAMPOS.map((c) => c.id))).estado, 'incompleta');
    assert.equal(revisarFicha(f, new Set()).estado, 'incompleta');
  }
});

test('fichero: funciona sin red, se une con la nube y una verificada nunca baja', async () => {
  const datos = new Map();
  const almacen = { getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => datos.set(k, v) };
  const nube = {};
  let red = false;
  const crear = (uid) => crearFichero({ uid, almacen, descargar: async () => (red ? Object.entries(nube).map(([card_id, status]) => ({ card_id, status })) : null),
    enviar: async (id, estado) => { if (red) nube[id] = mejorEstado(nube[id], estado); return red; } });
  const f = crear('u1');
  assert.equal(await f.poner('p05', 'verificada'), false);
  await f.poner('p05', 'incompleta');
  assert.deepEqual([f.todas(), nube], [{ p05: 'verificada' }, {}]);
  red = true;
  nube.p06 = 'verificada';
  assert.equal(await f.sincronizar(), true);
  assert.deepEqual(nube, { p05: 'verificada', p06: 'verificada' });
  await f.poner('p06', 'incompleta');
  assert.equal(f.todas().p06, 'verificada');
  f.marcarRevision('p05', true);
  assert.deepEqual([f.porRevisar('p05'), crear('u2').porRevisar('p05'), crear('u2').todas()], [true, false, {}]);
});

test('insignias de jefe con Plata o mejor y rango final del curso', () => {
  const ganadas = (p) => insignias(p).filter((i) => i.ganada).map((i) => i.nivel);
  assert.deepEqual(insignias({}).map((i) => i.nivel), [5, 10, 14]);
  assert.deepEqual(ganadas({ 5: { best_score: 599 }, 10: { best_score: 600 }, 14: { best_score: 1000 } }), [10, 14]);
  const curso = (f) => Object.fromEntries(NIVELES.map((n) => [n.id, { best_score: f(n.id) }]));
  assert.equal(rangoFinal(curso(() => 850)).rango, 'Residente Jefe');
  assert.equal(rangoFinal(curso(() => 849)).rango, 'Plata');
  assert.equal(rangoFinal(curso((id) => (id === 1 ? 299 : 1000))).rango, 'Oro');
  assert.equal(rangoFinal(curso(() => 300)).rango, 'Bronce');
});

test('desbloqueo de los niveles 5 a 14: 300 en el anterior y liberación del docente', () => {
  for (const n of NIVELES.filter((x) => x.id >= 5 && x.cargar)) {
    const con = (p) => ({ [n.id - 1]: { best_score: p } });
    assert.equal(estadoNivel(n, con(1000), { liberados: [1, 2, 3, 4] }), 'proximamente');
    assert.equal(estadoNivel(n, con(299), { liberados: [n.id] }), 'bloqueado');
    assert.equal(estadoNivel(n, con(300), { liberados: [n.id] }), 'disponible');
  }
});
