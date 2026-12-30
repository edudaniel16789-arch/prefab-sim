// Mecánica: combinar envases comerciales para cubrir una cantidad.
import { h, boton, num } from '../ui.js';
import { evaluarCompra } from '../evaluacion.js';

/** datos: { id, max, necesita, unidad, recomendado, envases:[{id,nombre,cantidad}], situacion, porque } */
export const compra = (datos) => (ctx) => {
  const n = Object.fromEntries(datos.envases.map((e) => [e.id, 0]));
  const lectura = h('p', { class: 'lectura fuerte', role: 'status' });
  const barra = h('i', {});
  const cuentas = {};
  const filas = datos.envases.map((e) => {
    cuentas[e.id] = h('strong', {}, '0');
    const paso = (d, t) => h('button', { type: 'button', class: 'flecha', 'data-envase': `${e.id}${d}`, 'aria-label': `${d > 0 ? 'Agregar' : 'Quitar'} ${e.nombre}`, onclick: () => { n[e.id] = Math.min(20, Math.max(0, n[e.id] + d)); pintar(); } }, t);
    return h('div', { class: 'tarjeta envase' }, h('span', { class: 'texto' }, e.nombre), paso(-1, '−'), cuentas[e.id], paso(1, '+'));
  });
  function pintar() {
    const r = evaluarCompra(n, datos);
    for (const e of datos.envases) cuentas[e.id].textContent = String(n[e.id]);
    lectura.textContent = `Llevas ${num(r.total, 1)} de ${num(datos.necesita, 1)} ${datos.unidad}`;
    barra.style.width = `${Math.min(100, (100 * r.total) / datos.necesita)}%`;
    barra.className = r.total >= datos.necesita ? 'm-bien' : 'm-medio';
    confirmar.disabled = r.total === 0;
  }
  const confirmar = boton('Confirmar', () => {
    const r = evaluarCompra(n, datos);
    confirmar.remove();
    filas.forEach((f) => f.querySelectorAll('button').forEach((b) => { b.disabled = true; }));
    if (r.fraccion < 1) ctx.error();
    ctx.registrar({ id: datos.id, puntos: datos.max * r.fraccion, max: datos.max });
    ctx.retro(['mal', 'medio', 'bien'][r.fraccion * 2], `${r.fraccion === 0 ? 'No alcanza' : r.fraccion === 1 ? 'Compra ajustada' : 'Alcanza, pero sobra de más'}: +${num(datos.max * r.fraccion, 1)} puntos`, datos.porque);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });
  ctx.zona.append(h('p', { class: 'situacion' }, datos.situacion), h('div', { class: 'medidor' }, lectura, h('div', { class: 'barra-llena' }, barra)), h('div', { class: 'mazo' }, filas));
  ctx.accion(confirmar);
  pintar();
};
