// Niveles 2, 3 y 4: resultados numéricos, puntos, rangos, desbloqueo y coherencia del contenido.
import test from 'node:test';
import assert from 'node:assert/strict';
import n1 from '../levels/nivel01.js';
import n2, { calcular as c2, PRUEBAS as p2 } from '../levels/nivel02.js';
import n3, { calcular as c3, PRUEBAS as p3 } from '../levels/nivel03.js';
import n4, { calcular as c4, PRUEBAS as p4 } from '../levels/nivel04.js';
import { NIVELES, estadoNivel, estrellas, resumenGlobal } from '../levels/config.js';
import { FASES, rango, eficiencia, resumir } from '../js/core/puntuacion.js';
import { dentroDeTolerancia, resolverCadena, evaluarCadena, reverberacion, evaluarIzaje } from '../js/core/evaluacion.js';
import { evaluar } from '../js/core/calculadora.js';
import { ESCENAS } from '../js/core/escenas.js';

const NUEVOS = [[n2, p2], [n3, p3], [n4, p4]];
const cerca = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('nivel 2: resultados del documento', () => {
  const c = c2();
  cerca(c.fcMPa, 24.52, 0.005); cerca(c.fyMPa, 411.9, 0.05); cerca(c.esfuerzo, 50, 1e-9); cerca(c.esfuerzoMPa, 4.9, 0.005);
  cerca(c.calorMJ, 1.056, 1e-9); cerca(c.blanca, 27, 1e-9); cerca(c.oscura, 72, 1e-9); cerca(c.diferencia, 45, 1e-9);
  cerca(c.cargaKN, 441.45, 1e-9); cerca(c.presionKPa, 0.981, 1e-9); cerca(c.dosMaquinas, 63, 0.02); cerca(c.equivalente25MPa, 255, 0.1);
});

test('nivel 3: resultados del documento', () => {
  const c = c3();
  cerca(c.pesoMarmol, 54, 1e-9); cerca(c.pesoCantera, 40, 1e-9); cerca(c.cargaTotal, 1200, 1e-9); cerca(c.absorcion, 15, 1e-9);
  cerca(c.antes, 4.71, 0.005); cerca(c.despues, 0.63, 0.005);
  cerca(c.matriz['Cerámica antiderrapante'], 4.55, 1e-9); cerca(c.matriz['Mármol pulido'], 2.15, 1e-9); cerca(c.matriz.Madera, 3, 1e-9);
  cerca(reverberacion({ volumen: 144, superficies: { a: 4.92 } }, { a: 1 }), 4.71, 0.005);
});

test('nivel 4: resultados del documento', () => {
  const c = c4();
  cerca(c.masa, 188.4, 1e-9); cerca(c.ocho, 1567.2, 1e-9); cerca(c.siete, 1378.8, 1e-9); cerca(c.usoSiete, 91.92, 0.001);
  cerca(c.cuatro, 813.6, 1e-9); cerca(c.usoCuatro, 54, 0.3); cerca(c.humedad, 18, 1e-9); cerca(c.flecha, 2.86, 0.005);
  cerca(c.ochoAluminio, 578, 0.5); cerca(c.barraAcero, 471, 1e-9); cerca(c.barraAluminio, 162, 1e-9); cerca(c.ahorro, 65.6, 0.05); cerca(c.varilla, 0.997, 0.0005);
});

test('los reactivos aceptan el valor del documento con ±2 % y sus diagnósticos no chocan con la respuesta', () => {
  const documento = { 2: [24.5, 411.9, 50, 1.06, 45], 3: [54, 1200, 15, 4.71, 0.63], 4: [188.4, 1567, 92, 18, 2.86] };
  for (const [n, p] of NUEVOS) {
    p.reactivosCalculo.forEach((r, i) => {
      assert.ok(dentroDeTolerancia(documento[n.id][i], r.esperado), `${n.id}/${r.id}`);
      assert.ok(!dentroDeTolerancia(r.esperado * 1.021, r.esperado) && !dentroDeTolerancia(r.esperado * 0.979, r.esperado));
      assert.ok(r.unidades.includes(r.unidad), r.id);
      for (const d of r.diagnosticos) assert.ok(!dentroDeTolerancia(d.valor, r.esperado), `${n.id}/${r.id}: ${d.valor}`);
    });
  }
});

test('cada nivel reparte 200, 250, 250 y 200 puntos', () => {
  const suma = (l) => l.reduce((t, x) => t + x.puntos, 0);
  for (const [n] of NUEVOS) for (const f of FASES.filter((x) => x.id !== 'eficiencia')) assert.equal(suma(n.pasos.filter((p) => p.fase === f.id)), f.max, `${n.id} ${f.id}`);
  assert.deepEqual([suma(p2.aCiegas.elementos), suma(p2.capacidades.casos), suma(p3.quejas.casos), suma(p3.ciclo.elementos), suma(p4.maderas.elementos), suma(p4.metales.elementos), suma(p4.fibras.tablas), suma(p4.corrosion.elementos)],
    [100, 100, 100, 35, 100, 100, 45, 80]);
  assert.equal(p3.rocas.tarjetas.length * p3.rocas.puntosPorTarjeta, 100);
  assert.equal(p3.redisenio.zonas.reduce((t, z) => t + z.max, 0), 125);
  for (const z of p3.redisenio.zonas) assert.equal(Math.max(...z.opciones.map((o) => o.puntos)), z.max);
  assert.equal(p4.pergolaMar.puntosOpcion + p4.pergolaMar.puntosCriterio * p4.pergolaMar.maxCriterios, 50);
  for (const o of p4.pergolaMar.opciones) assert.equal(o.relevantes.length, p4.pergolaMar.maxCriterios);
});

test('jugar perfecto da 1,000 en cada nivel y nunca se sale de 0 a 1,000', () => {
  for (const [n, p] of NUEVOS) {
    const extra = (e) => e.opciones.find((o) => o.nivel === 'mejor').efecto;
    const efectos = p.eventos.map(extra);
    const caras = p.pergolaMar ? p.pergolaMar.opciones.map((o) => o.efecto) : [{}];
    for (const cara of caras) {
      const total = [...efectos, cara];
      const presupuesto = n.costoBase + total.reduce((t, e) => t + (e.presupuesto ?? 0), 0);
      const dias = n.indicadores.tiempo + total.reduce((t, e) => t + (e.tiempo ?? 0), 0);
      assert.ok(dias <= n.plazoMaximo, `nivel ${n.id}: ${dias} días`);
      const e = eficiencia({ segundos: 900, objetivoMin: n.objetivoMin, presupuesto, costoBase: n.costoBase, pistas: 0, errores: 0 });
      const reactivos = n.pasos.map((x) => ({ fase: x.fase, puntos: x.puntos, max: x.puntos }));
      assert.equal(resumir(reactivos, e).total, 1000, `nivel ${n.id}`);
    }
    const peor = eficiencia({ segundos: 1e6, objetivoMin: 15, presupuesto: n.costoBase * 9, costoBase: n.costoBase, pistas: 3, errores: 99 });
    assert.equal(resumir(n.pasos.map((x) => ({ fase: x.fase, puntos: -5, max: x.puntos })), peor).total, 0);
    assert.equal(resumir(n.pasos.map((x) => ({ fase: x.fase, puntos: 1e6, max: x.puntos })), { tiempo: 1e6, presupuesto: 1e6, precision: 1e6 }).total, 1000);
  }
});

test('los 12 campos de la ficha suman 125 aunque se guarden redondeados', () => {
  const { muestras, campos, max } = p2.perceptual;
  const n = muestras.length * campos.length;
  assert.equal(n, 12);
  const reactivos = Array.from({ length: n }, () => ({ fase: 'ejecucion', puntos: Math.round((max / n) * 100) / 100, max: max / n }));
  assert.equal(resumir(reactivos, { tiempo: 0, presupuesto: 0, precision: 0 }).fases.ejecucion.puntos, 125);
  for (const m of muestras) for (const c of campos) {
    assert.ok(c.opciones.includes(m.valores[c.id]), `${m.id} ${c.id}`);
    assert.ok(!c.requiere || m.observa[c.requiere]);
  }
});

test('cadenas de unidades: la correcta cancela y las distractoras no pasan', () => {
  for (const c of p2.cadenas) {
    const elegir = (ids) => ids.map((id) => c.fracciones.find((f) => f.id === id));
    assert.ok(evaluarCadena(c.inicio, elegir(c.correctas), c.objetivo).bien, c.id);
    // Ningún otro subconjunto de fracciones debe darse por bueno.
    for (let m = 1; m < 2 ** c.fracciones.length; m++) {
      const ids = c.fracciones.filter((_, i) => m & (1 << i)).map((f) => f.id);
      if ([...ids].sort().join() !== [...c.correctas].sort().join()) assert.ok(!evaluarCadena(c.inicio, elegir(ids), c.objetivo).bien, `${c.id}: ${ids}`);
    }
  }
  const mal = evaluarCadena(p2.cadenas[0].inicio, ['kgf', 'cm2-mal'].map((id) => p2.cadenas[0].fracciones.find((f) => f.id === id)), p2.cadenas[0].objetivo);
  assert.deepEqual([mal.unidades, mal.bien], [true, false]);
  assert.deepEqual(resolverCadena({ valor: 2, num: 't' }, []).num, ['t']);
});

test('plan de izaje: sobrecarga 0, 7 sin margen, 4 y 4 completo', () => {
  const tipo = (plan) => { const r = evaluarIzaje(plan, p4.planIzaje); return [r.tipo, r.fraccion]; };
  assert.deepEqual(tipo([8]), ['sobrecarga', 0]);
  assert.deepEqual(tipo([7, 1]), ['critico', 0.5]);
  assert.deepEqual(tipo([4, 4]), ['completo', 1]);
  assert.deepEqual(tipo([5, 3]), ['completo', 1]);
  assert.deepEqual(tipo([2, 2, 2, 2]), ['fraccionado', 0.8]);
});

test('contenido completo: respuestas existentes, escenas, versiones y nombres de reactivos', () => {
  for (const [n, p] of NUEVOS) {
    const ficha = NIVELES.find((x) => x.id === n.id);
    assert.equal(ficha.version, n.version);
    assert.match(n.version, new RegExp(`^n0${n.id}-\\d+\\.\\d+\\.\\d+$`));
    assert.ok(n.version.length <= 20 && n.pasos.every((x) => x.pistas.length && typeof x.montar === 'function'));
    for (const e of p.eventos) {
      assert.deepEqual(e.opciones.map((o) => o.nivel).sort(), ['mala', 'media', 'mejor']);
      for (const o of e.opciones) assert.ok(ESCENAS.includes(o.escena), o.escena);
      assert.ok(n.reactivos[e.id]);
    }
    for (const x of [p.aCiegas, p.maderas, p.metales, p.ciclo, p.corrosion].filter(Boolean)) for (const el of x.elementos) {
      assert.ok(el.acepta.every((a) => x.etiquetas.some((t) => t.id === a)));
      assert.ok(n.reactivos[`${x.prefijo}-${el.id}`], `${x.prefijo}-${el.id}`);
    }
    for (const x of [p.capacidades, p.quejas].filter(Boolean)) for (const c of x.casos) assert.ok((c.opciones ?? x.opciones).some((o) => o.id === c.correcta) && n.reactivos[`${x.prefijo}-${c.id}`]);
    assert.ok(n.cierre.frase && n.cierre.reflexion && n.contrato.aviso.includes('supuestos didácticos'));
  }
  assert.equal(n1.version, '1.0.0'); // el rediseño no cambia la versión del Nivel 1
});

test('rangos, estrellas y desbloqueo en los límites', () => {
  assert.deepEqual([299, 300, 599, 600, 849, 850].map(rango), ['Contrato no aprobado', 'Bronce', 'Bronce', 'Plata', 'Plata', 'Oro']);
  assert.deepEqual([299, 300, 599, 600, 849, 850, undefined].map(estrellas), [0, 1, 1, 2, 2, 3, 0]);
  const abiertos = { liberados: [1, 2, 3, 4] };
  for (const id of [2, 3, 4]) {
    const n = NIVELES[id - 1];
    assert.equal(estadoNivel(n, { [id - 1]: { best_score: 299 } }, abiertos), 'bloqueado');
    assert.equal(estadoNivel(n, { [id - 1]: { best_score: 300 } }, abiertos), 'disponible');
  }
});

test('liberación: el alumno espera al docente y el docente abre todo lo construido', () => {
  const [uno, dos, , cuatro] = NIVELES;
  const sinConstruir = { id: 15, mundo: 3, titulo: 'De prueba' };
  const listo = { 1: { best_score: 900 }, 2: { best_score: 700 } };
  assert.equal(estadoNivel(uno, {}), 'disponible');
  assert.equal(estadoNivel(dos, listo, { liberados: [1] }), 'proximamente'); // cerrado de nuevo: no se juega, pero el puntaje sigue en `listo`
  assert.equal(estadoNivel(dos, listo, { liberados: [1, 2] }), 'completado');
  assert.equal(estadoNivel(cuatro, {}, { liberados: [1], docente: true }), 'disponible');
  assert.equal(estadoNivel(sinConstruir, {}, { liberados: [15], docente: true }), 'proximamente');
});

test('resumen global: suma, progreso sobre 14 y rango por promedio de completados', () => {
  assert.deepEqual(resumenGlobal({}), { puntos: 0, completados: 0, total: 14, rango: 'Aprendiz' });
  assert.deepEqual(resumenGlobal({ 1: { best_score: 900 }, 2: { best_score: 700 }, 3: { best_score: 200 } }), { puntos: 1800, completados: 2, total: 14, rango: 'Plata' });
});

test('calculadora: jerarquía, paréntesis y errores', () => {
  assert.deepEqual(['0.161*144/4.92', '48*0.02+84*0.03+48*0.03', '2*(3+4)', '-5+8', '6/0', '2+', '2(3)', ''].map(evaluar).map((v) => (v === null ? null : Number(v.toFixed(4)))),
    [4.7122, 4.92, 14, 3, null, null, null, null]);
});
