// Ilustraciones SVG con animación CSS ligera (respeta prefers-reduced-motion).
import { h, s } from './ui.js';

const r = (x, y, width, height, clase, extra = {}) => s('rect', { x, y, width, height, class: clase, ...extra });
const linea = (x1, y1, x2, y2, clase) => s('line', { x1, y1, x2, y2, class: clase });

const CAPAS = {
  ok: () => [s('path', { d: 'M140 62 l14 15 l28 -32', class: 'e-palomita' })],
  grieta: () => [s('path', { d: 'M160 20 l-7 18 l11 14 l-9 18 l8 14 l-6 16', class: 'e-grieta' })],
  ruido: () => [0, 1, 2].map((i) => s('path', {
    d: `M${205 + i * 18} ${40 - i * 8} q${14 + i * 4} ${20 + i * 8} 0 ${40 + i * 16}`, class: 'e-onda', style: `animation-delay:${i * 0.25}s`,
  })),
  humedad: () => [r(100, 66, 120, 34, 'e-humedad'), ...[118, 150, 184, 206].map((x, i) =>
    s('circle', { cx: x, cy: 60, r: 4, class: 'e-gota', style: `animation-delay:${i * 0.3}s` }))],
  costo: () => [0, 1, 2].map((i) => s('g', { class: 'e-moneda', style: `animation-delay:${i * 0.18}s` },
    s('circle', { cx: 130 + i * 30, cy: 60, r: 15 }), s('text', { x: 130 + i * 30, y: 66 }, '$'))),
  retraso: () => [s('circle', { cx: 160, cy: 60, r: 28, class: 'e-reloj' }),
    linea(160, 60, 160, 40, 'e-manecilla'), linea(160, 60, 174, 60, 'e-manecilla fija')],
};
const NOMBRES = {
  ok: 'Muro terminado sin defectos', grieta: 'Grieta en la junta del muro', ruido: 'El ruido atraviesa el muro',
  humedad: 'Humedad en la base del muro', costo: 'Sobrecosto', retraso: 'Retraso en el programa',
};

/** Muro visto de frente con la consecuencia encima. */
export const escena = (tipo) => s('svg', { viewBox: '0 0 320 120', class: 'escena', role: 'img', 'aria-label': NOMBRES[tipo] },
  r(20, 8, 280, 8, 'e-losa'), r(20, 100, 280, 10, 'e-losa'), r(100, 16, 120, 84, 'e-muro'),
  linea(140, 16, 140, 100, 'e-junta'), linea(180, 16, 180, 100, 'e-junta'), CAPAS[tipo]());

/** Corte del muro de panel de yeso que se arma paso a paso (8 etapas). */
export function montajeMuro() {
  const etapa = (i, ...n) => s('g', { class: 'm-etapa', style: `animation-delay:${(i - 1) * 0.55}s` }, n);
  const postes = Array.from({ length: 18 }, (_, i) => Math.min(i * 30.5, 500));
  return h('figure', { class: 'montaje' },
    s('svg', { viewBox: '-6 -14 512 178', role: 'img', 'aria-label': 'Montaje del muro de panel de yeso, paso a paso' },
      r(-6, -14, 512, 10, 'e-losa'), r(-6, 154, 512, 10, 'e-losa'),
      etapa(1, linea(0, 153, 500, 153, 'm-trazo'), linea(0, -3, 500, -3, 'm-trazo')),
      etapa(2, r(0, -4, 500, 6, 'm-canal'), r(0, 148, 500, 6, 'm-canal')),
      etapa(3, postes.map((x) => r(Math.min(x, 497), 0, 3, 150, 'm-poste'))),
      etapa(4, s('path', { d: 'M0 96 H200 V60 M200 96 H420 V110', class: 'm-cable' }), r(194, 50, 12, 10, 'm-caja'), r(414, 108, 12, 10, 'm-caja')),
      // Cada capa posterior deja a la vista una franja de la anterior.
      etapa(5, r(110, 0, 390, 150, 'm-panel1')),
      etapa(6, r(200, 0, 300, 150, 'm-aislante')),
      etapa(7, r(300, 0, 200, 150, 'm-panel2'), linea(361, 0, 361, 150, 'e-junta'), linea(422, 0, 422, 150, 'e-junta')),
      etapa(8, r(400, 0, 100, 150, 'm-pintura'))),
    h('figcaption', {}, 'De izquierda a derecha: estructura e instalaciones, primera cara, colchoneta, segunda cara y acabado.'));
}
