// Mecánica: decisión con varias opciones válidas; se premia elegir y justificar con criterios.
import { h, boton } from '../ui.js';
import { escena } from '../escenas.js';
import { describirEfecto } from './decision.js';

/**
 * datos: { id, situacion, puntosOpcion, puntosCriterio, maxCriterios, criterios:[{id,texto}],
 *          opciones:[{id,texto,relevantes:[idCriterio],efecto,escena,consecuencia,porque}] }
 */
export const justificar = (datos) => (ctx) => {
  let opcion = null;
  const marcados = new Set();
  const alternativas = datos.opciones.map((o) => h('button', { type: 'button', class: 'opcion', 'aria-pressed': 'false', onclick: () => { opcion = o; pintar(); } }, o.texto));
  const criterios = datos.criterios.map((c) => h('button', { type: 'button', class: 'opcion', 'aria-pressed': 'false', onclick: () => {
    if (marcados.has(c.id)) marcados.delete(c.id);
    else if (marcados.size < datos.maxCriterios) marcados.add(c.id);
    else aviso.textContent = `Solo puedes marcar ${datos.maxCriterios}. Quita uno para cambiarlo.`;
    pintar();
  } }, c.texto));
  const aviso = h('p', { class: 'ayuda', role: 'status' }, `Marca hasta ${datos.maxCriterios} criterios que sostengan tu elección.`);

  function pintar() {
    alternativas.forEach((b, i) => b.setAttribute('aria-pressed', String(datos.opciones[i] === opcion)));
    criterios.forEach((b, i) => b.setAttribute('aria-pressed', String(marcados.has(datos.criterios[i].id))));
    confirmar.disabled = !opcion || marcados.size === 0;
  }

  const confirmar = boton('Confirmar', () => {
    confirmar.remove();
    const buenos = [...marcados].filter((c) => opcion.relevantes.includes(c));
    const maxCriterios = datos.puntosCriterio * datos.maxCriterios;
    const puntos = buenos.length * datos.puntosCriterio;
    ctx.registrar({ id: `${datos.id}-opcion`, puntos: datos.puntosOpcion, max: datos.puntosOpcion });
    ctx.registrar({ id: `${datos.id}-criterios`, puntos, max: maxCriterios });
    ctx.error(marcados.size - buenos.length);
    alternativas.forEach((b) => { b.disabled = true; });
    criterios.forEach((b, i) => {
      const { id } = datos.criterios[i];
      b.disabled = true;
      if (opcion.relevantes.includes(id)) b.classList.add(marcados.has(id) ? 'bien' : 'medio');
      else if (marcados.has(id)) b.classList.add('mal');
    });
    aviso.textContent = 'Verde: criterio relevante que marcaste. Amarillo: relevante que faltó. Rojo: no sostiene esta elección.';
    ctx.afectar(opcion.efecto);
    ctx.retro(puntos === maxCriterios ? 'bien' : 'medio', `${opcion.consecuencia} · +${datos.puntosOpcion + puntos} puntos`, escena(opcion.escena),
      h('p', { class: 'efecto' }, describirEfecto(opcion.efecto)), opcion.porque);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });

  ctx.zona.append(h('p', { class: 'situacion' }, datos.situacion), h('div', { class: 'opciones' }, alternativas),
    h('h2', {}, '¿Qué criterios la sostienen?'), aviso, h('div', { class: 'opciones', style: 'grid-template-columns:repeat(auto-fit,minmax(150px,1fr))' }, criterios));
  ctx.accion(confirmar);
};
