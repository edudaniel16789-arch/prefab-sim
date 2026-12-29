// Mecánica: serie corta de casos, uno a la vez, con una sola respuesta correcta.
import { h, barajar } from '../ui.js';

/** datos: { prefijo, cierre, casos:[{id,texto,correcta,puntos,porque,opciones?:[{id,texto}]}], opciones?:[{id,texto}] } */
export const preguntas = (datos) => (ctx) => {
  let actual = 0;
  let aciertos = 0;
  const caso = h('div', {});
  const bitacora = h('ul', { class: 'bitacora' });

  function mostrar() {
    const c = datos.casos[actual];
    // Las opciones comunes conservan su orden para que se puedan comparar entre casos.
    const lista = c.opciones ? barajar(c.opciones) : datos.opciones;
    caso.replaceChildren(h('p', { class: 'rotulo' }, `Caso ${actual + 1} de ${datos.casos.length}`), h('p', { class: 'pregunta', tabindex: '-1' }, c.texto),
      h('div', { class: 'opciones' }, lista.map((o) => h('button', { type: 'button', class: 'opcion', onclick: () => responder(c, o, lista) }, o.texto))));
  }

  function responder(c, o, lista) {
    const bien = o.id === c.correcta;
    if (bien) aciertos += 1; else ctx.error();
    ctx.registrar({ id: `${datos.prefijo}-${c.id}`, puntos: bien ? c.puntos : 0, max: c.puntos });
    const correcta = lista.find((x) => x.id === c.correcta).texto;
    bitacora.prepend(h('li', { class: bien ? 'bien' : 'mal', role: 'status' }, h('strong', {}, `${c.texto} ${bien ? 'Correcto' : 'Era'}: ${correcta}. `), c.porque));
    actual += 1;
    if (actual < datos.casos.length) {
      mostrar();
      caso.querySelector('.pregunta').focus({ preventScroll: true });
      return;
    }
    caso.remove();
    ctx.retro(aciertos === actual ? 'bien' : aciertos >= actual / 2 ? 'medio' : 'mal', `${aciertos} de ${actual} correctas`, datos.cierre);
    ctx.completar();
  }

  ctx.zona.append(caso, bitacora);
  mostrar();
};
