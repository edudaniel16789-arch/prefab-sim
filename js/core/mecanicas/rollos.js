// Mecánica: colocar los rollos de membrana en la azotea, de la parte baja a la alta.
import { h, s, boton, num } from '../ui.js';
import { fraccionOrden } from '../evaluacion.js';

/** datos: { id, max, franjas, cierre } — la franja 1 está junto a la bajada. */
export const rollos = (datos) => (ctx) => {
  let orden = [];
  let cerrado = false;
  const alto = 34;
  const dib = s('svg', { viewBox: `-10 -30 500 ${datos.franjas * alto + 74}`, class: 'lamina', role: 'group', 'aria-label': 'Azotea en planta: la bajada de agua está abajo' });
  const aviso = h('p', { class: 'lectura', role: 'status' }, 'Toca la primera franja que vas a colocar.');
  const poner = (i) => {
    if (cerrado) return;
    orden = orden.includes(i) ? orden.filter((x) => x !== i) : [...orden, i];
    pintar();
  };
  function pintar() {
    dib.replaceChildren(s('rect', { x: -6, y: -6, width: 492, height: datos.franjas * alto + 12, fill: 'url(#g-concreto)', stroke: '#16294d', 'stroke-width': 4 }),
      ...Array.from({ length: datos.franjas }, (_, i) => {
        const y = (datos.franjas - 1 - i) * alto;
        const lugar = orden.indexOf(i);
        return s('g', { class: 'franja', 'data-franja': i, tabindex: '0', role: 'button', 'aria-label': `Franja ${i + 1} desde la bajada${lugar >= 0 ? `, colocada en lugar ${lugar + 1}` : ''}`,
          onclick: () => poner(i), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poner(i); dib.querySelector(`[data-franja="${i}"]`).focus(); } } },
        s('rect', { x: 0, y, width: 480, height: alto, fill: lugar >= 0 ? 'url(#g-sombra)' : '#dfe6ef', stroke: '#16294d', 'stroke-width': 1.5 }),
        s('text', { x: 240, y: y + 22, class: `texto-croquis${lugar >= 0 ? ' claro' : ''}` }, lugar >= 0 ? `Rollo ${lugar + 1}` : ''));
      }), s('text', { x: 240, y: -13, class: 'texto-croquis' }, 'Parte alta (+160 mm)'), s('circle', { cx: 240, cy: datos.franjas * alto + 12, r: 9, fill: '#2374c9', stroke: '#16294d', 'stroke-width': 2 }),
      s('text', { x: 240, y: datos.franjas * alto + 38, class: 'texto-croquis' }, 'Bajada de agua'));
    aviso.textContent = orden.length ? `${orden.length} de ${datos.franjas} franjas colocadas. Toca una franja para quitarla.` : 'Toca la primera franja que vas a colocar.';
    confirmar.disabled = orden.length < datos.franjas;
  }
  const confirmar = boton('Confirmar', () => {
    cerrado = true;
    confirmar.remove();
    const f = fraccionOrden(orden);
    const puntos = datos.max * f;
    if (f < 1) ctx.error();
    ctx.registrar({ id: datos.id, puntos, max: datos.max });
    ctx.retro(f === 1 ? 'bien' : f >= 0.6 ? 'medio' : 'mal', `+${num(puntos, 1)} de ${datos.max} puntos`, datos.cierre);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });
  ctx.zona.append(aviso, dib);
  ctx.accion(confirmar);
  pintar();
};
