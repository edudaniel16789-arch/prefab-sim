// Mecánica: plomear una columna en dos direcciones moviendo las cuñas hasta centrar las burbujas.
import { h, s, boton, num, dibujo, supuesto } from '../ui.js';

/** datos: { prefijo, inicio:{x,y}, tolerancia, alto, puntos, cierre:[texto] } (mm) */
export const plomeo = (datos) => (ctx) => {
  const pos = { ...datos.inicio };
  const nombre = { x: 'Eje X', y: 'Eje Y' };
  const vistas = {};
  const lecturas = {};
  let botones = [];
  const vista = (k) => {
    const dib = dibujo('0 0 200 230', `<path d="M0 206h200v24H0z" fill="url(#g-sombra)"/><path d="M58 176h84v34H58z" fill="url(#g-concreto)" stroke="#16294d" stroke-width="3"/><path d="M100 10v176" stroke="#2374c9" stroke-width="2" stroke-dasharray="7 5"/>`, { clase: 'vista-plomo', etiqueta: `Columna vista en ${nombre[k]}` });
    const col = s('rect', { x: 80, y: 20, width: 40, height: 172, fill: 'url(#g-concreto)', stroke: '#16294d', 'stroke-width': 3 });
    const burbuja = s('circle', { cx: 100, cy: 14, r: 7, fill: '#d9f56b', stroke: '#16294d', 'stroke-width': 2 });
    dib.append(col, s('rect', { x: 50, y: 4, width: 100, height: 20, rx: 10, fill: '#bfe3a0', stroke: '#16294d', 'stroke-width': 2 }), s('path', { d: 'M88 4v20M112 4v20', stroke: '#16294d', 'stroke-width': 2 }), burbuja);
    vistas[k] = { col, burbuja };
    lecturas[k] = h('strong', {});
    const b = [[-3, '◀ 3 mm'], [-1, '◀ 1 mm'], [1, '1 mm ▶'], [3, '3 mm ▶']].map(([d, t]) => boton(t, () => { pos[k] += d; pintar(); }, 'secundario chico', { 'data-cuna': `${k}${d}` }));
    botones.push(...b);
    return h('div', { class: 'plomo' }, h('h2', {}, nombre[k]), dib, lecturas[k], h('div', { class: 'controles-poste' }, b));
  };
  const nodos = ['x', 'y'].map(vista);
  function pintar() {
    for (const k of ['x', 'y']) {
      vistas[k].col.setAttribute('transform', `rotate(${pos[k] * 0.35} 100 192)`);
      vistas[k].burbuja.setAttribute('cx', String(100 - Math.max(-42, Math.min(42, pos[k] * 2))));
      lecturas[k].textContent = `Desplome: ${Math.abs(pos[k])} mm${pos[k] ? ` (1/${num(datos.alto / Math.abs(pos[k]))})` : ', a plomo'}`;
    }
  }
  const confirmar = boton('Confirmar', () => {
    confirmar.remove();
    botones.forEach((b) => { b.disabled = true; });
    let total = 0;
    for (const k of ['x', 'y']) {
      const bien = Math.abs(pos[k]) <= datos.tolerancia;
      if (!bien) ctx.error();
      total += bien ? datos.puntos[k] : 0;
      ctx.registrar({ id: `${datos.prefijo}-${k}`, puntos: bien ? datos.puntos[k] : 0, max: datos.puntos[k] });
    }
    const max = datos.puntos.x + datos.puntos.y;
    ctx.retro(total === max ? 'bien' : total ? 'medio' : 'mal', `+${total} de ${max} puntos`, ...datos.cierre);
    ctx.completar();
  }, 'confirmar grande');
  ctx.zona.append(h('p', { class: 'ayuda' }, `Mueve las cuñas hasta dejar cada eje en ${datos.tolerancia} mm o menos. `, supuesto()), h('div', { class: 'plomos' }, nodos));
  ctx.accion(confirmar);
  pintar();
};
