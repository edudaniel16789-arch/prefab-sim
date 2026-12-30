// El marcado SVG se interpreta como XML: un atributo repetido o una etiqueta sin cerrar rompe el dibujo completo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NIVELES } from '../levels/config.js';

const vistos = [];
globalThis.DOMParser = class { parseFromString(marcado) { vistos.push(marcado); return { documentElement: {} }; } };
globalThis.document = { importNode: () => ({ setAttribute() {} }) };
const { jefe, medalla } = await import('../js/core/jefes.js');

function revisar(xml) {
  const pila = [];
  for (const [, cierre, nombre, atributos, solo] of xml.matchAll(/<(\/?)([\w-]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g)) {
    const claves = [...atributos.matchAll(/([\w:-]+)="/g)].map((m) => m[1]);
    assert.equal(new Set(claves).size, claves.length, `atributo repetido: <${nombre}${atributos}>`);
    if (cierre) assert.equal(pila.pop(), nombre, 'etiqueta mal cerrada'); else if (!solo) pila.push(nombre);
  }
  assert.deepEqual(pila, []);
  assert.equal(xml.replace(/<(\/?)([\w-]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g, '').includes('<'), false, `etiqueta ilegible en ${xml.slice(0, 80)}`);
  assert.doesNotMatch(xml, /undefined|NaN/);
}

test('todas las láminas, jefes y medallas son SVG válido', async () => {
  for (const figura of ['auditor', 'costos', 'comision']) { jefe(figura); jefe(figura, true); }
  medalla('P1', true); medalla('P1', false);
  for (const n of NIVELES.filter((x) => x.id >= 5 && x.cargar)) for (const p of (await n.cargar()).default.pasos) {
    if (!p.datos.lamina) continue;
    p.datos.lamina({});
    if (p.tipo === 'formulario') for (const c of p.datos.campos) for (const o of c.opciones) p.datos.lamina({ [c.id]: o.id });
  }
  assert.ok(vistos.length > 10);
  vistos.forEach(revisar);
});
