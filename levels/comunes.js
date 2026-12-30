// Armado de los niveles 5 a 14: cada paso declara su mecánica (`tipo`) y sus datos; nada de lógica en los textos.
import { num } from '../js/core/ui.js';
import { preguntas } from '../js/core/mecanicas/preguntas.js';
import { emparejar } from '../js/core/mecanicas/emparejar.js';
import { clasificar } from '../js/core/mecanicas/clasificar.js';
import { numerico } from '../js/core/mecanicas/numerico.js';
import { ordenar } from '../js/core/mecanicas/ordenar.js';
import { decision } from '../js/core/mecanicas/decision.js';
import { formulario, puntosDe } from '../js/core/mecanicas/formulario.js';
import { senalar } from '../js/core/mecanicas/senalar.js';
import { tabla } from '../js/core/mecanicas/tabla.js';
import { compra } from '../js/core/mecanicas/compra.js';
import { clima } from '../js/core/mecanicas/clima.js';
import { modular } from '../js/core/mecanicas/modular.js';
import { lineas } from '../js/core/mecanicas/lineas.js';
import { esfuerzos } from '../js/core/mecanicas/esfuerzos.js';
import { plomeo } from '../js/core/mecanicas/plomeo.js';
import { rollos } from '../js/core/mecanicas/rollos.js';
import { fuentes } from '../js/core/mecanicas/fuentes.js';

const MECANICAS = { preguntas, emparejar, clasificar, numerico, ordenar, decision, formulario, senalar, tabla, compra, clima, modular, lineas, esfuerzos, plomeo, rollos, fuentes };
const suma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);

/** Puntos máximos que entrega una mecánica con esos datos. */
export function maximo(tipo, d) {
  if (tipo === 'preguntas') return suma(d.casos, 'puntos');
  if (tipo === 'emparejar') return suma(d.elementos, 'puntos');
  if (tipo === 'clasificar') return d.tarjetas.length * d.puntosPorTarjeta;
  if (tipo === 'formulario') return suma(d.campos, 'max');
  if (tipo === 'tabla') return suma(d.campos, 'puntos');
  if (tipo === 'esfuerzos') return suma(d.retos, 'puntos');
  if (tipo === 'modular') return d.maxCuatrapeo + d.maxCortes;
  if (tipo === 'plomeo') return d.puntos.x + d.puntos.y;
  return d.max;
}

/** Identificador → nombre legible de cada reactivo del paso (resultados y panel docente). */
function nombres({ tipo, titulo, datos: d }) {
  const con = (lista, texto) => lista.map((x) => [`${d.prefijo}-${x.id}`, `${titulo}: ${texto(x)}`]);
  if (tipo === 'preguntas') return con(d.casos, (c) => c.texto);
  if (tipo === 'emparejar') return con(d.elementos, (e) => e.titulo);
  if (tipo === 'clasificar') return con(d.tarjetas, (t) => t.texto);
  if (tipo === 'formulario' || tipo === 'tabla') return con(d.campos, (c) => c.nombre);
  if (tipo === 'esfuerzos') return con(d.retos, (_) => `reto ${d.retos.indexOf(_) + 1}`);
  if (tipo === 'modular') return [[`${d.prefijo}-cuatrapeo`, 'Modulación: cuatrapeo'], [`${d.prefijo}-cortes`, 'Modulación: cortes innecesarios']];
  if (tipo === 'plomeo') return [[`${d.prefijo}-x`, 'Plomeo en el eje X'], [`${d.prefijo}-y`, 'Plomeo en el eje Y']];
  return [[d.id, `${{ numerico: 'Cálculo: ', decision: 'Decisión: ' }[tipo] ?? ''}${titulo}`]];
}

export const paso = (fase, tipo, titulo, pista, datos, intro) => ({ fase, tipo, titulo, pistas: [pista], datos, intro });
export const seleccion = (...a) => paso('seleccion', ...a);
export const ejecucion = (...a) => paso('ejecucion', ...a);
/** Reactivo de cálculo de 50 puntos. `lectura` dice qué significa el resultado y pasa al resumen técnico. */
export const calculo = (id, titulo, pista, datos) => paso('calculo', 'numerico', titulo, pista, { id, max: 50, diagnosticos: [], ...datos });
/** Evento de 50 puntos. Cada opción: [texto, efecto, escena, consecuencia, porqué]. */
export const evento = (id, titulo, pista, situacion, mejor, media, mala) => paso('decisiones', 'decision', titulo, pista, {
  id, max: 50, situacion, opciones: [['mejor', mejor], ['media', media], ['mala', mala]].map(([nivel, [texto, efecto, escena, consecuencia, porque]]) => ({ nivel, texto, efecto, escena, consecuencia, porque })),
}, 'Los montos y días de cada consecuencia son supuestos didácticos.');

/** Pregunta con cuatro opciones; la primera es la correcta y se barajan al mostrarse. */
export const q = (id, puntos, texto, opciones, porque) => ({ id, puntos, texto, porque, correcta: 'a', opciones: opciones.map((t, i) => ({ id: 'abcdef'[i], texto: t })) });
/** Verdadero o falso. */
export const VF = [{ id: 'v', texto: 'Verdadero' }, { id: 'f', texto: 'Falso' }];
export const vf = (id, puntos, texto, correcta, porque) => ({ id, puntos, texto, correcta, porque });
/** Opción de formulario. */
export const op = (id, texto, puntos, porque) => ({ id, texto, puntos, porque });
/** Punto tocable dentro de una lámina. */
export const punto = (id, n, x, y) => `<g data-item="${id}" class="punto-caliente"><circle class="halo" cx="${x}" cy="${y}" r="25"/><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 6}">${n}</text></g>`;
export { puntosDe };

export const AVISO = 'Los datos con la etiqueta «Dato supuesto», el presupuesto y los días son supuestos didácticos: no son normas ni precios de mercado.';

export function armarNivel(n) {
  const calculos = n.pasos.filter((p) => p.tipo === 'numerico');
  return {
    ...n,
    indicadores: { presupuesto: n.costoBase, tiempo: n.diasIniciales, calidad: 90 },
    contrato: { ...n.contrato, aviso: AVISO },
    cierre: { ...n.cierre, tablas: [{ titulo: 'Lectura correcta de cada cálculo', encabezados: ['Cálculo', 'Resultado', 'Qué significa'],
      filas: calculos.map(({ titulo, datos: d }) => [titulo, `${num(d.esperado, d.decimales ?? 2)} ${d.unidad}`, d.lectura]) }, ...n.cierre.tablas] },
    pasos: n.pasos.map((p) => ({ ...p, puntos: maximo(p.tipo, p.datos), montar: MECANICAS[p.tipo](p.datos) })),
    reactivos: Object.fromEntries(n.pasos.flatMap(nombres)),
  };
}
