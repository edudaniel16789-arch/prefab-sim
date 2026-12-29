// Mecánica: filtrar soluciones por requisitos obligatorios y elegir la final.
import { h, boton } from '../ui.js';

/**
 * datos: { prefijo, puntosTabla, puntosEleccion, correcta, concepto, requisitos:[{id,texto}],
 *          soluciones:[{id,nombre,celdas:{req:{valor,cumple,porque}}, alElegir:{titulo,texto,efecto}}] }
 */
export const filtro = (datos) => (ctx) => {
  const marcas = {};
  const celdas = [];

  const celda = (sol, req) => {
    const d = sol.celdas[req.id];
    const clave = `${sol.id}-${req.id}`;
    const opcion = (valor, texto) => h('button', {
      type: 'button', class: 'opcion-marca', 'aria-pressed': 'false', 'aria-label': `${sol.nombre}, ${req.texto}: ${texto}`,
      onclick: (e) => {
        marcas[clave] = valor;
        for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget));
        revisar.disabled = Object.keys(marcas).length < celdas.length;
      },
    }, texto);
    const td = h('td', { 'data-req': req.texto }, h('span', { class: 'valor' }, d.valor),
      h('div', { class: 'marcas' }, opcion(true, 'Cumple'), opcion(false, 'Incumple')));
    celdas.push({ td, clave, d, sol, req });
    return td;
  };

  const revisar = boton('Revisar tabla', () => {
    const fallas = celdas.filter((c) => marcas[c.clave] !== c.d.cumple);
    for (const c of celdas) {
      const bien = marcas[c.clave] === c.d.cumple;
      c.td.classList.add(bien ? 'bien' : 'mal');
      c.td.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    }
    ctx.error(fallas.length);
    const max = datos.puntosTabla;
    ctx.registrar({ id: `${datos.prefijo}-tabla`, puntos: max * (celdas.length - fallas.length) / celdas.length, max });
    revisar.remove();
    ctx.retro(fallas.length === 0 ? 'bien' : fallas.length < 3 ? 'medio' : 'mal',
      fallas.length ? `${celdas.length - fallas.length} de ${celdas.length} marcas correctas` : 'Filtro correcto',
      h('ul', {}, celdas.filter((c) => !c.d.cumple || fallas.includes(c)).map((c) =>
        h('li', {}, h('strong', {}, `${c.sol.nombre} · ${c.req.texto}: `), c.d.porque))));
    elegirFinal();
  }, 'grande', { disabled: true });

  function elegirFinal() {
    const opciones = h('div', { class: 'opciones' }, datos.soluciones.map((sol) =>
      h('button', { type: 'button', class: 'opcion', onclick: (e) => {
        opciones.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        const bien = sol.id === datos.correcta;
        e.currentTarget.classList.add(bien ? 'bien' : 'mal');
        ctx.registrar({ id: `${datos.prefijo}-solucion`, puntos: bien ? datos.puntosEleccion : 0, max: datos.puntosEleccion });
        if (!bien) ctx.error();
        ctx.afectar(sol.alElegir.efecto ?? {});
        ctx.retro(bien ? 'bien' : 'mal', sol.alElegir.titulo, sol.alElegir.texto, datos.concepto);
        ctx.completar();
      } }, sol.nombre)));
    ctx.zona.append(h('h2', {}, 'Elige la solución que propondrás al cliente'), opciones);
  }

  ctx.zona.append(
    h('table', { class: 'filtro' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Solución'), datos.requisitos.map((r) => h('th', { scope: 'col' }, r.texto)))),
      h('tbody', {}, datos.soluciones.map((sol) =>
        h('tr', {}, h('th', { scope: 'row' }, sol.nombre), datos.requisitos.map((r) => celda(sol, r)))))),
    h('div', { class: 'acciones' }, revisar));
};
