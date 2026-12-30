// Mecánica: levantar hiladas de block con piezas enteras, medias o cortadas.
import { h, s, boton, num, arrastrable } from '../ui.js';
import { evaluarModulacion } from '../evaluacion.js';

/** datos: { prefijo, maxCuatrapeo, maxCortes, hiladas, largo, junta, entero, medio, mediosMax, piezas:[{id,nombre,ancho}], cierre } (cm) */
export const modular = (datos) => (ctx) => {
  const filas = Array.from({ length: datos.hiladas }, () => []);
  let actual = 0;
  let cerrado = false;
  const { largo, junta } = datos;
  const usado = (f) => f.reduce((t, p) => t + p + junta, 0);
  const libre = (f) => largo - usado(f);
  const dib = s('svg', { viewBox: `-14 -8 ${largo + 28} ${datos.hiladas * 34 + 48}`, class: 'modulado', role: 'img', 'aria-label': 'Muro visto de frente, por hiladas' });
  const marco = h('div', { class: 'croquis' }, dib);
  const aviso = h('p', { class: 'lectura', role: 'status' });

  function pintar() {
    dib.replaceChildren(s('rect', { x: -14, y: datos.hiladas * 34 + 2, width: largo + 28, height: 12, fill: 'url(#g-sombra)' }),
      s('path', { d: `M0 -6V${datos.hiladas * 34 + 2}M${largo} -6V${datos.hiladas * 34 + 2}`, stroke: '#a3241b', 'stroke-width': 2, 'stroke-dasharray': '6 4' }),
      ...filas.flatMap((f, i) => {
        let x = 0;
        const y = (datos.hiladas - 1 - i) * 34;
        const fondo = s('rect', { x: 0, y, width: largo, height: 32, fill: i === actual && !cerrado ? '#fff1c9' : '#eef3f9', class: 'hilada', onclick: () => { if (!cerrado) { actual = i; pintar(); } } });
        return [fondo, ...f.map((p) => { const r = s('rect', { x, y, width: p, height: 32, rx: 2, fill: p === datos.entero ? 'url(#g-concreto)' : p === datos.medio ? 'url(#g-plata)' : 'url(#g-naranja)', stroke: '#16294d', 'stroke-width': 1.5, 'pointer-events': 'none' }); x += p + junta; return r; })];
      }), s('text', { x: largo / 2, y: datos.hiladas * 34 + 30, class: 'texto-croquis' }, `${num(largo / 100, 2)} m`));
    const f = filas[actual];
    const falta = Math.max(0, libre(f));
    aviso.textContent = libre(f) <= 0 ? `Hilada ${actual + 1} completa.` : `Hilada ${actual + 1}: faltan ${num(falta, 1)} cm.`;
    chicos.forEach((b, i) => { b.disabled = cerrado || datos.piezas[i].ancho > libre(f) + 0.5; });
    confirmar.disabled = filas.some((x) => !x.length);
  }
  const agregar = (ancho) => {
    if (cerrado || ancho > libre(filas[actual]) + 0.5) return;
    filas[actual].push(ancho);
    if (libre(filas[actual]) <= 0 && actual < datos.hiladas - 1 && !filas[actual + 1].length) actual += 1;
    pintar();
  };
  const chicos = datos.piezas.map((p) => {
    const asa = h('span', { class: 'asa', 'aria-hidden': 'true' }, '⠿');
    const b = h('button', { type: 'button', class: 'tarjeta', 'data-pieza': p.id, onclick: () => agregar(p.ancho) }, asa, h('span', {}, p.nombre));
    arrastrable(b, { asa, zonas: () => [marco], alSoltar: () => agregar(p.ancho), activo: () => !b.disabled });
    return b;
  });
  const llenar = boton('Llenar con enteros', () => { const f = filas[actual]; while (libre(f) >= datos.entero - 0.5) f.push(datos.entero); if (libre(f) <= 0 && actual < datos.hiladas - 1 && !filas[actual + 1].length) actual += 1; pintar(); }, 'secundario chico', { 'data-pieza': 'llenar' });
  const quitar = boton('Quitar última', () => { filas[actual].pop(); pintar(); }, 'secundario chico');
  const selector = h('div', { class: 'controles-poste' }, filas.map((_, i) => boton(`Hilada ${i + 1}`, () => { actual = i; pintar(); }, 'secundario chico')));
  const patio = h('div', { class: 'patio' }, chicos, llenar, quitar);

  const confirmar = boton('Confirmar', () => {
    cerrado = true;
    confirmar.remove();
    patio.remove();
    selector.remove();
    const r = evaluarModulacion(filas, datos);
    pintar();
    aviso.textContent = '';
    ctx.registrar({ id: `${datos.prefijo}-cuatrapeo`, puntos: datos.maxCuatrapeo * r.cuatrapeo, max: datos.maxCuatrapeo });
    ctx.registrar({ id: `${datos.prefijo}-cortes`, puntos: datos.maxCortes * r.cortes, max: datos.maxCortes });
    ctx.error((r.cuatrapeo < 1 ? 1 : 0) + (r.cortes < 1 ? 1 : 0));
    const total = datos.maxCuatrapeo * r.cuatrapeo + datos.maxCortes * r.cortes;
    ctx.retro(total === datos.maxCuatrapeo + datos.maxCortes ? 'bien' : total >= 50 ? 'medio' : 'mal', `+${num(total, 1)} de ${datos.maxCuatrapeo + datos.maxCortes} puntos`,
      h('ul', {}, h('li', {}, r.completas.every(Boolean) ? 'Las hiladas miden lo pedido.' : 'Hay hiladas incompletas: no llegan al largo del muro.'),
        h('li', {}, r.cuatrapeo === 1 ? 'Las juntas verticales no se alinean: hay cuatrapeo.' : 'Hay juntas verticales alineadas o hiladas incompletas: el muro pierde trabazón.'),
        h('li', {}, r.cortes === 1 ? 'Sin cortes innecesarios.' : 'Se usaron cortes que la modulación no necesita.')), datos.cierre);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });
  ctx.zona.append(h('p', { class: 'ayuda' }, 'Elige una hilada y agrega piezas de izquierda a derecha. La junta de 1 cm se coloca sola.'), selector, marco, aviso, patio);
  ctx.accion(confirmar);
  pintar();
};
