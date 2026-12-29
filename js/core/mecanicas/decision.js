// Mecánica: evento de obra con tres opciones y consecuencias en los indicadores.
import { h, barajar, num, pesos, supuesto } from '../ui.js';
import { escena } from '../escenas.js';

/** datos: { id, max, situacion, tabla?:{encabezados,filas,nota}, opciones:[{texto,nivel:'mejor'|'media'|'mala',efecto,escena,consecuencia,porque}] } */
const FACTOR = { mejor: 1, media: 0.5, mala: 0 };
const TONO = { mejor: 'bien', media: 'medio', mala: 'mal' };

const signo = (n) => (n > 0 ? '+' : '−');
export function describirEfecto({ presupuesto = 0, tiempo = 0, calidad = 0 }) {
  const partes = [];
  if (presupuesto) partes.push(`Presupuesto ${signo(presupuesto)}${pesos(Math.abs(presupuesto))}`);
  if (tiempo) partes.push(`Tiempo ${signo(tiempo)}${num(Math.abs(tiempo), 1)} ${Math.abs(tiempo) === 1 ? 'día' : 'días'}`);
  if (calidad) partes.push(`Calidad ${signo(calidad)}${num(Math.abs(calidad))} %`);
  return partes.length ? partes.join(' · ') : 'Sin cambio en presupuesto, tiempo ni calidad';
}

export const decision = (datos) => (ctx) => {
  const opciones = h('div', { class: 'opciones' }, barajar(datos.opciones).map((o) =>
    h('button', { type: 'button', class: 'opcion', onclick: (e) => {
      opciones.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      e.currentTarget.classList.add(TONO[o.nivel]);
      const puntos = datos.max * FACTOR[o.nivel];
      ctx.registrar({ id: datos.id, puntos, max: datos.max });
      if (o.nivel !== 'mejor') ctx.error();
      ctx.afectar(o.efecto);
      ctx.retro(TONO[o.nivel], `${o.consecuencia} · +${puntos} puntos`, escena(o.escena),
        h('p', { class: 'efecto' }, describirEfecto(o.efecto)), o.porque);
      ctx.completar();
    } }, o.texto)));
  const t = datos.tabla;
  ctx.zona.append(h('p', { class: 'situacion' }, datos.situacion),
    t ? h('div', { class: 'tabla-ancha' }, h('table', {}, h('thead', {}, h('tr', {}, t.encabezados.map((x) => h('th', {}, x)))),
      h('tbody', {}, t.filas.map(([a, ...resto]) => h('tr', {}, h('th', {}, a), resto.map((x) => h('td', {}, x)))))),
    h('p', { class: 'nota' }, supuesto(), ` ${t.nota}`)) : '', opciones);
};
