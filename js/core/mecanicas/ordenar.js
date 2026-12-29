// Mecánica: ordenar los pasos de un proceso (arrastrar o botones subir/bajar).
import { h, boton, barajar, arrastrable } from '../ui.js';
import { fraccionOrden, pasosEnOrden } from '../evaluacion.js';

/** datos: { id, max, pasos:[{texto,porque}], animar?: () => Element, pregunta?: texto } — `pasos` va en el orden correcto. */
export const ordenar = (datos) => (ctx) => {
  let orden = barajar(datos.pasos.map((_, i) => i));
  if (fraccionOrden(orden) > 0.6) orden = orden.reverse(); // que nunca empiece casi resuelto
  let cerrado = false;
  const lista = h('ol', { class: 'secuencia' });

  const mover = (desde, hasta) => {
    if (cerrado || hasta < 0 || hasta >= orden.length || desde === hasta) return;
    orden.splice(hasta, 0, ...orden.splice(desde, 1));
    pintar();
  };

  function pintar() {
    lista.replaceChildren(...orden.map((paso, i) => {
      const asa = h('span', { class: 'asa', 'aria-hidden': 'true' }, '⠿');
      const { texto } = datos.pasos[paso];
      const flecha = (simbolo, nombre, delta) => h('button', {
        type: 'button', class: 'flecha', 'aria-label': `${nombre}: ${texto}`, disabled: i + delta < 0 || i + delta >= orden.length,
        onclick: () => {
          mover(i, i + delta);
          const botones = lista.children[i + delta].querySelectorAll('.flecha');
          (botones[delta < 0 ? 0 : 1].disabled ? botones[delta < 0 ? 1 : 0] : botones[delta < 0 ? 0 : 1]).focus();
        },
      }, simbolo);
      const li = h('li', { class: 'tarjeta' }, asa, h('span', { class: 'posicion' }, String(i + 1)),
        h('span', { class: 'texto' }, texto), flecha('▲', 'Subir', -1), flecha('▼', 'Bajar', 1));
      arrastrable(li, {
        asa, activo: () => !cerrado, zonas: () => [...lista.children],
        alSoltar: (z) => mover(i, [...lista.children].indexOf(z)),
      });
      return li;
    }));
  }

  const revisar = boton('Confirmar', () => {
    cerrado = true;
    revisar.remove();
    const bien = new Set(pasosEnOrden(orden));
    const fraccion = fraccionOrden(orden);
    const puntos = datos.max * fraccion;
    ctx.registrar({ id: datos.id, puntos, max: datos.max });
    ctx.error(orden.length - bien.size);
    lista.replaceChildren(...datos.pasos.map((p, i) => {
      const puesto = orden.indexOf(i);
      const ok = bien.has(puesto);
      return h('li', { class: `tarjeta ${ok ? 'bien' : 'mal'}` }, h('span', { class: 'posicion' }, String(i + 1)),
        h('span', { class: 'texto' }, h('strong', {}, p.texto), h('small', {},
          `${ok ? 'Bien ubicado.' : `Lo pusiste en el lugar ${puesto + 1}.`} ${p.porque}`)));
    }));
    ctx.retro(fraccion === 1 ? 'bien' : fraccion >= 0.6 ? 'medio' : 'mal', `+${Math.round(puntos)} puntos`,
      fraccion === 1 ? 'Secuencia correcta de principio a fin.'
        : `${bien.size} de ${orden.length} pasos quedaron bien ordenados entre sí. Arriba está la secuencia correcta.`,
      datos.animar?.());
    if (datos.pregunta) ctx.retro('info', 'Para pensar (sin puntos)', datos.pregunta);
    ctx.completar();
  }, 'confirmar grande');

  pintar();
  ctx.zona.append(h('p', { class: 'ayuda' }, 'Arrastra desde el asa ⠿ o usa las flechas.'), lista);
  ctx.accion(revisar);
};
