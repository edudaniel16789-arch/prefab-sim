// Mecánica: repartir líneas (viguetas, puntales) sobre una planta, sin pasar la separación máxima.
import { h, s, boton, num, dibujo } from '../ui.js';
import { evaluarPostes } from '../evaluacion.js';

/**
 * datos: { id, max, eje:'x'|'y', largo, ancho, separacion, imanes:[cm], singular, plural, fondo:marcado, ayuda, explica:[texto] }
 * La planta mide largo (sobre el eje) × ancho, en cm. Los bordes son apoyos: no llevan línea.
 */
export const lineas = (datos) => (ctx) => {
  const enX = datos.eje === 'x';
  const [W, H] = enX ? [datos.largo, datos.ancho] : [datos.ancho, datos.largo];
  let lista = [];
  let cerrado = false;
  const capa = s('g', {});
  const dib = dibujo(`-46 -46 ${W + 92} ${H + 92}`, `<rect x="-14" y="-14" width="${W + 28}" height="${H + 28}" fill="url(#g-sombra)" stroke="#16294d" stroke-width="3"/><rect width="${W}" height="${H}" fill="#f7f1e4" stroke="#16294d" stroke-width="2"/>${datos.fondo ?? ''}`,
    { clase: 'planta', etiqueta: datos.ayuda });
  dib.append(capa);
  const aviso = h('p', { class: 'lectura', role: 'status' }, 'Toca la planta para colocar.');
  const campo = h('input', { type: 'number', min: 1, max: datos.largo - 1, 'aria-label': 'Distancia desde el borde, en cm', placeholder: 'cm' });

  const iman = (v) => { const m = datos.imanes.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)); return Math.abs(m - v) <= 14 ? m : Math.round(v); };
  function poner(v) {
    if (cerrado || !(v > 0 && v < datos.largo)) return;
    const cerca = lista.findIndex((x) => Math.abs(x - v) <= 10);
    if (cerca >= 0) lista.splice(cerca, 1); else lista.push(iman(v));
    pintar();
  }
  function pintar() {
    lista.sort((a, b) => a - b);
    const cortes = [0, ...lista, datos.largo];
    capa.replaceChildren(...lista.map((v) => s('rect', { x: enX ? v - 6 : 0, y: enX ? 0 : v - 6, width: enX ? 12 : W, height: enX ? H : 12, fill: enX ? 'url(#g-acero)' : 'url(#g-naranja)', stroke: '#16294d', 'stroke-width': 2 })),
      ...cortes.slice(1).map((v, i) => { const claro = v - cortes[i]; const m = cortes[i] + claro / 2; return s('text', { x: enX ? m : W + 26, y: enX ? -22 : m + 6, class: `texto-croquis${claro > datos.separacion + 1 ? ' mal' : ''}` }, String(Math.round(claro))); }));
    aviso.textContent = `${lista.length} ${lista.length === 1 ? datos.singular : datos.plural}. Las cotas están en cm; en rojo, las que pasan de ${datos.separacion}.`;
    confirmar.disabled = !lista.length;
  }
  dib.addEventListener('click', (ev) => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(dib.getScreenCTM().inverse()); poner(enX ? p.x : p.y); });

  const confirmar = boton('Confirmar', () => {
    cerrado = true;
    confirmar.remove();
    controles.remove();
    const r = evaluarPostes([0, ...lista, datos.largo], { largo: datos.largo, separacion: datos.separacion });
    const puntos = datos.max * r.fraccion;
    ctx.registrar({ id: datos.id, puntos, max: datos.max });
    ctx.error(r.excedidos + r.duplicados + r.sobrantes);
    ctx.retro(r.fraccion > 0.97 ? 'bien' : r.fraccion >= 0.6 ? 'medio' : 'mal', `+${num(puntos)} de ${datos.max} puntos`,
      r.excedidos ? `${r.excedidos} ${r.excedidos === 1 ? 'espacio pasa' : 'espacios pasan'} de ${datos.separacion} cm.` : r.sobrantes || r.duplicados ? 'La separación cumple, pero sobran piezas.' : 'La separación cumple en toda la planta.', ...datos.explica);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });
  const controles = h('form', { class: 'patio', onsubmit: (e) => { e.preventDefault(); poner(Number(campo.value)); campo.value = ''; campo.focus(); } }, campo,
    boton(`Colocar a esa distancia`, null, 'secundario chico', { type: 'submit' }), boton('Quitar todo', () => { lista = []; pintar(); }, 'secundario chico'));
  ctx.zona.append(h('p', { class: 'ayuda' }, `${datos.ayuda} Toca una pieza colocada para quitarla.`), h('div', { class: 'croquis' }, dib), aviso, controles);
  ctx.accion(confirmar);
  pintar();
};
