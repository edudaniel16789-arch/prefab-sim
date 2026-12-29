// Ilustraciones SVG con animación CSS ligera (respeta prefers-reduced-motion).
import { h, s, dibujo } from './ui.js';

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

// Consecuencias que no ocurren en un muro: viñetas independientes.
const HOJA = '<path d="M116 12h70l22 22v76h-92z" fill="#fff" stroke="#16294d" stroke-width="3" stroke-linejoin="round"/><path d="M186 12v22h22" fill="none" stroke="#16294d" stroke-width="3"/><path d="M130 48h62M130 62h62M130 76h40" stroke="#8fa3b8" stroke-width="4" stroke-linecap="round"/>';
const NAVE = '<path d="M70 60h180v50H70z" fill="url(#g-concreto)" stroke="#16294d" stroke-width="3"/><path d="M130 76h60v34h-60z" fill="#4d5a6b"/>';
const VINETAS = {
  documento: ['Decisión respaldada con documentos', `${HOJA}<circle cx="206" cy="92" r="19" fill="url(#g-verde)"/><path class="e-palomita" style="stroke:#fff;stroke-width:5" d="M197 92l7 7 12-14"/>`],
  riesgo: ['Riesgo sin controlar', '<g class="e-pulso"><path d="M160 14l54 92H106z" fill="url(#g-amarillo)" stroke="#16294d" stroke-width="4" stroke-linejoin="round"/><path d="M160 44v30" stroke="#16294d" stroke-width="8" stroke-linecap="round"/><circle cx="160" cy="90" r="5" fill="#16294d"/></g>'],
  fresco: ['La bodega se mantiene fresca', `${NAVE}<path d="M58 62l102-40 102 40z" fill="#fff" stroke="#16294d" stroke-width="3"/><path d="M58 62l102-40 102 40" fill="none" stroke="#5cb3f5" stroke-width="7"/><circle cx="282" cy="24" r="14" fill="url(#g-oro)"/><path class="e-palomita" d="M146 92l10 11 20-23"/>`],
  calor: ['El calor entra por el techo', `${NAVE}<path d="M58 62l102-40 102 40z" fill="#4b5563" stroke="#16294d" stroke-width="3"/><circle cx="282" cy="24" r="16" fill="url(#g-oro)"/><g stroke="#a3241b" stroke-width="5" fill="none" stroke-linecap="round" class="e-pulso"><path d="M110 70q8 10 0 20t0 18M160 66q8 10 0 20t0 18M210 70q8 10 0 20t0 18"/></g>`],
  oxido: ['Corrosión en las piezas metálicas', '<path d="M50 40h220v12H50zM50 82h220v12H50zM60 52h200v30H60z" fill="url(#g-acero)" stroke="#16294d" stroke-width="3"/><g fill="#b5521b" class="e-pulso"><circle cx="98" cy="62" r="12"/><circle cx="116" cy="74" r="8"/><circle cx="180" cy="46" r="8"/><circle cx="214" cy="70" r="14"/><circle cx="232" cy="88" r="8"/></g><path d="M20 112q15-10 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#2374c9" stroke-width="5"/>'],
  metal: ['Piezas metálicas protegidas', '<path d="M50 40h220v12H50zM50 82h220v12H50zM60 52h200v30H60z" fill="url(#g-acero)" stroke="#16294d" stroke-width="3"/><path class="e-palomita" d="M140 66l14 15 28-32"/><path d="M20 112q15-10 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#2374c9" stroke-width="5"/>'],
  piso: ['Piso seguro y en buen estado', '<path d="M30 110L90 50h140l60 60z" fill="url(#g-concreto)" stroke="#16294d" stroke-width="3"/><path d="M70 110l45-60M160 110V50M250 110l-45-60M58 82h204" stroke="#6d7a8b" stroke-width="2.500"/><path class="e-palomita" d="M140 72l14 15 28-32"/>'],
  resbalon: ['Piso dañado o resbaloso', '<path d="M30 110L90 50h140l60 60z" fill="url(#g-plata)" stroke="#16294d" stroke-width="3"/><path d="M100 62l26 10M190 66l34 14M140 92l40 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g class="e-pulso"><path d="M160 10l30 50h-60z" fill="url(#g-amarillo)" stroke="#16294d" stroke-width="3" stroke-linejoin="round"/><path d="M160 26v16" stroke="#16294d" stroke-width="5" stroke-linecap="round"/><circle cx="160" cy="51" r="3" fill="#16294d"/></g>'],
};
export const ESCENAS = [...Object.keys(CAPAS), ...Object.keys(VINETAS)];

/** Consecuencia ilustrada: una viñeta, o el muro visto de frente con el efecto encima. */
export const escena = (tipo) => (VINETAS[tipo] ? dibujo('0 0 320 120', VINETAS[tipo][1], { clase: 'escena', etiqueta: VINETAS[tipo][0] }) : escenaMuro(tipo));

const escenaMuro = (tipo) => s('svg', { viewBox: '0 0 320 120', class: 'escena', role: 'img', 'aria-label': NOMBRES[tipo] },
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
