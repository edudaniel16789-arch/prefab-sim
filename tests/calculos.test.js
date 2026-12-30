// Cálculos del Nivel 1 y reglas de puntuación. Sin dependencias: node --test tests/calculos.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import nivel, { DATOS, calcular } from '../levels/nivel01.js';
import { NIVELES, MUNDOS, estadoNivel } from '../levels/config.js';
import { FASES, rango, eficiencia, resumir, factorIntento } from '../js/core/puntuacion.js';
import { leerNumero, dentroDeTolerancia, pasosEnOrden, fraccionOrden, evaluarPostes, iman, postesNecesarios } from '../js/core/evaluacion.js';
import { aCSV } from '../js/core/csv.js';

const cerca = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('cálculos del contrato', () => {
  const c = calcular();
  cerca(c.area, 30);
  cerca(c.pesoM2, 240);
  cerca(c.pesoConcreto, 7200);
  cerca(c.cargaConcreto, 720);
  cerca(c.pesoPanel, 537);
  cerca(c.cargaPanel, 53.7);
  cerca(c.relacion, 13.4, 0.05);
  cerca(c.volumenPieza, 0.375);
  cerca(c.pesoPieza, 900);
  assert.equal(c.piezas, 8);
  assert.equal(c.postes, 18);
  cerca(c.costos.A, 40500);
  cerca(c.costos.B, 22500);
  cerca(c.costos.C, 48000);
});

test('datos de la tabla 5.4 sin cambios', () => {
  const { A, B, C } = DATOS.soluciones;
  assert.deepEqual([A.peso, B.peso, C.peso], [240, 17.9, 240]);
  assert.deepEqual([A.stc, B.stc, C.stc], ['Alto (sin cifra)', '44', '49']);
  assert.deepEqual([A.plazo, B.plazo, C.plazo], [8, 3, 10]);
  assert.deepEqual([A.precio, B.precio, C.precio], [1350, 750, 1600]);
  assert.deepEqual([A.matriz, B.matriz, C.matriz], [3.1, 4.4, 2.4]);
  cerca(DATOS.pesosMatriz.reduce((s, [, p]) => s + p, 0), 1);
});

test('los puntos de las fases suman 1,000 y el nivel los reparte completos', () => {
  assert.equal(FASES.reduce((s, f) => s + f.max, 0), 1000);
  for (const f of FASES.filter((x) => x.id !== 'eficiencia')) {
    assert.equal(nivel.pasos.filter((p) => p.fase === f.id).reduce((s, p) => s + p.puntos, 0), f.max, f.id);
  }
});

test('rangos y factor por intento', () => {
  assert.deepEqual([1000, 850, 849, 600, 599, 300, 299, 0].map(rango),
    ['Oro', 'Oro', 'Plata', 'Plata', 'Bronce', 'Bronce', 'Contrato no aprobado', 'Contrato no aprobado']);
  assert.deepEqual([1, 2, 3, 4].map(factorIntento), [1, 0.6, 0.3, 0]);
});

test('eficiencia: extremos y punto medio', () => {
  const caso = (x) => eficiencia({ segundos: 0, objetivoMin: 15, presupuesto: 22500, costoBase: 22500, pistas: 0, errores: 0, ...x });
  assert.deepEqual(caso({}), { tiempo: 40, presupuesto: 30, precision: 30 });
  cerca(caso({ segundos: 15 * 60 }).tiempo, 40);
  cerca(caso({ segundos: 22.5 * 60 }).tiempo, 20);
  cerca(caso({ segundos: 30 * 60 }).tiempo, 0);
  cerca(caso({ presupuesto: 22500 * 1.25 }).presupuesto, 0);
  cerca(caso({ pistas: 3, errores: 100 }).precision, 0);
});

test('la mejor partida posible da exactamente 1,000', () => {
  const reactivos = nivel.pasos.map((p, i) => ({ id: String(i), fase: p.fase, puntos: p.puntos, max: p.puntos }));
  const mejorPresupuesto = 22500 + 450 + 600; // las cuatro mejores decisiones
  const e = eficiencia({ segundos: 600, objetivoMin: 15, presupuesto: mejorPresupuesto, costoBase: 22500, pistas: 0, errores: 0 });
  assert.equal(resumir(reactivos, e).total, 1000);
});

test('la puntuación nunca sale de 0 a 1,000, ni con datos absurdos', () => {
  const absurdos = [-1e9, -1, 0, 0.5, 1e9, NaN, Infinity, -Infinity, undefined];
  const azar = () => absurdos[Math.floor(Math.random() * absurdos.length)];
  for (let i = 0; i < 5000; i++) {
    const reactivos = Array.from({ length: 25 }, () => ({ fase: FASES[Math.floor(Math.random() * 5)].id, puntos: azar(), max: 125 }));
    const e = eficiencia({ segundos: azar(), objetivoMin: 15, presupuesto: azar(), costoBase: 22500, pistas: azar(), errores: azar() });
    const { total, fases } = resumir(reactivos, e);
    assert.ok(Number.isInteger(total) && total >= 0 && total <= 1000, String(total));
    for (const f of FASES) assert.ok(fases[f.id].puntos >= 0 && fases[f.id].puntos <= f.max);
  }
});

test('lectura de números y tolerancia', () => {
  assert.deepEqual(['7200', '7,200', ' 7 200 ', '$22,500', '13.4', '.5', '1,234,567.8'].map(leerNumero), [7200, 7200, 7200, 22500, 13.4, 0.5, 1234567.8]);
  for (const t of ['', '.', '13,4', '72,00', 'abc', '1.2.3', '5 kg', '1e3']) assert.equal(leerNumero(t), null, t);
  assert.ok(dentroDeTolerancia(7344, 7200) && dentroDeTolerancia(7056, 7200) && dentroDeTolerancia(13.4, 7200 / 537));
  assert.ok(!dentroDeTolerancia(7345, 7200) && !dentroDeTolerancia(13, 7200 / 537));
});

test('orden de pasos', () => {
  assert.equal(fraccionOrden([0, 1, 2, 3, 4, 5, 6, 7]), 1);
  assert.equal(fraccionOrden([7, 6, 5, 4, 3, 2, 1, 0]), 0);
  assert.equal(pasosEnOrden([7, 0, 1, 2, 3, 4, 5, 6]).length, 7); // un solo paso fuera de lugar
});

test('postes', () => {
  const m = { largo: 1000, separacion: 61 };
  const ideal = Array.from({ length: 18 }, (_, i) => Math.min(i * 61, 1000));
  assert.equal(postesNecesarios(1000, 61), 18);
  assert.equal(evaluarPostes(ideal, m).fraccion, 1);
  assert.equal(evaluarPostes([], m).fraccion, 0);
  assert.equal(evaluarPostes([0, 1000], m).fraccion, 0);
  const sinUno = evaluarPostes(ideal.filter((_, i) => i !== 5), m);
  assert.equal(sinUno.excedidos, 1);
  cerca(sinUno.fraccion, 0.878);
  assert.equal(evaluarPostes([...ideal, 61], m).duplicados, 1);
  assert.ok(evaluarPostes([...ideal, 61], m).fraccion < 1);
  assert.ok(evaluarPostes(ideal.slice(0, -1), m).sinExtremos);
  assert.equal(iman(66, [0], m), 61);
  assert.equal(iman(995, [976], m), 1000);
  assert.equal(iman(30, [0], m), 30);
});

test('catálogo: 14 niveles con id fijo y desbloqueo por 300 puntos', () => {
  assert.deepEqual(NIVELES.map((n) => n.id), Array.from({ length: 14 }, (_, i) => i + 1));
  assert.ok(NIVELES.every((n) => MUNDOS.some((m) => m.id === n.mundo)));
  assert.equal(NIVELES[0].version, nivel.version);
  const abierto = { liberados: [1, 2] };
  assert.equal(estadoNivel(NIVELES[4], {}), 'proximamente'); // construido, pero cerrado
  assert.equal(estadoNivel(NIVELES[1], { 1: { best_score: 299 } }, abierto), 'bloqueado');
  assert.equal(estadoNivel(NIVELES[1], { 1: { best_score: 300 } }, abierto), 'disponible');
});

test('CSV: acentos, comillas y fórmulas neutralizadas', () => {
  assert.equal(aCSV([['Ñandú "X"', '=1+1', null]]), '\uFEFF"Ñandú ""X""","\'=1+1",""');
});
