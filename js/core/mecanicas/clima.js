// Mecánica: activar medidas para bajar la evaporación del concreto, con cálculo en vivo.
import { h, boton, num, dato } from '../ui.js';
import { evaporacion } from '../evaluacion.js';

/** datos: { id, max, base:{Ta,Tc,HR,V}, limite, datos, medidas:[{id,nombre,cambia:{},sirve,porque}], cierre:[texto] } */
export const clima = (datos) => (ctx) => {
  const activas = new Set();
  const lectura = h('strong', {});
  const barra = h('i', {});
  const detalle = h('p', { class: 'lectura', role: 'status' });
  const estado = () => Object.assign({}, datos.base, ...datos.medidas.filter((m) => activas.has(m.id)).map((m) => m.cambia));
  const botones = datos.medidas.map((m) => h('button', { type: 'button', class: 'opcion', 'data-id': m.id, 'aria-pressed': 'false', onclick: () => {
    if (activas.has(m.id)) activas.delete(m.id); else activas.add(m.id);
    pintar();
  } }, m.nombre));
  function pintar() {
    const e = estado();
    const E = evaporacion(e);
    lectura.textContent = `${num(E, 2)} kg/m²·h`;
    barra.style.width = `${Math.min(100, (100 * E) / (datos.limite * 1.6))}%`;
    barra.className = E < datos.limite * 0.6 ? 'm-bien' : E < datos.limite ? 'm-medio' : 'm-mal';
    detalle.textContent = `Aire ${e.Ta} °C · Concreto ${e.Tc} °C · Humedad ${num(100 * e.HR)} % · Viento ${e.V} km/h`;
    botones.forEach((b) => b.setAttribute('aria-pressed', String(activas.has(b.dataset.id))));
    confirmar.disabled = activas.size === 0;
  }
  const confirmar = boton('Confirmar', () => {
    const E = evaporacion(estado());
    const malas = datos.medidas.filter((m) => activas.has(m.id) && !m.sirve);
    const fraccion = E >= datos.limite ? 0 : malas.length ? 0.5 : 1;
    confirmar.remove();
    botones.forEach((b) => { b.disabled = true; });
    ctx.error(malas.length + (E >= datos.limite ? 1 : 0));
    ctx.registrar({ id: datos.id, puntos: datos.max * fraccion, max: datos.max });
    ctx.zona.append(h('ul', { class: 'bitacora' }, datos.medidas.map((m) => h('li', { class: m.sirve ? 'bien' : 'mal' }, h('strong', {}, `${m.nombre}: `), m.porque))));
    ctx.retro(['mal', 'medio', 'bien'][fraccion * 2], `E = ${num(E, 2)} kg/m²·h: +${num(datos.max * fraccion, 1)} de ${datos.max} puntos`, ...datos.cierre);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });
  ctx.zona.append(h('ul', { class: 'datos' }, datos.datos.map((d) => h('li', {}, dato(d)))),
    h('div', { class: 'medidor' }, 'Evaporación: ', lectura, h('div', { class: 'barra-llena' }, barra)), detalle, h('div', { class: 'opciones dobles' }, botones));
  ctx.accion(confirmar);
  pintar();
};
