// Mecánica: configurar varios campos a la vez, con dibujo y lectura en vivo opcionales.
import { h, boton, barajar } from '../ui.js';

/**
 * datos: { prefijo, ayuda?, cierre, fijo?, compacto?, campos:[{id,nombre,texto?,max,opciones:[{id,texto,puntos,porque}]}],
 *          lamina?: (eleccion) => SVG, lectura?: (eleccion) => texto }
 * `puntos` puede ser función de la elección completa. En la lámina, un toque en [data-item] pasa a la siguiente opción.
 */
export const puntosDe = (o, eleccion) => (typeof o.puntos === 'function' ? o.puntos(eleccion) : o.puntos);

export const formulario = (datos) => (ctx) => {
  const eleccion = {};
  let cerrado = false;
  const marco = h('div', { class: 'croquis' });
  const lectura = h('p', { class: 'lectura fuerte', role: 'status' });
  const campos = datos.campos.map((c) => {
    const opciones = datos.fijo ? c.opciones : barajar(c.opciones);
    const nombre = `campo-${c.id}`;
    const control = datos.compacto
      ? h('select', { id: nombre, onchange: (e) => poner(c.id, e.target.value) }, h('option', { value: '' }, 'Elige…'), opciones.map((o) => h('option', { value: o.id }, o.texto)))
      : h('div', { class: 'opciones', role: 'group', 'aria-labelledby': nombre }, opciones.map((o) => h('button', { type: 'button', class: 'opcion', 'data-id': o.id, 'aria-pressed': 'false', onclick: () => poner(c.id, o.id) }, o.texto)));
    const nodo = h('div', { class: 'campo-obra', 'data-campo': c.id },
      h(datos.compacto ? 'label' : 'h2', datos.compacto ? { for: nombre } : { id: nombre }, c.nombre), c.texto && h('p', {}, c.texto), control);
    return { c, control, nodo, opciones };
  });

  function poner(campo, valor) {
    if (cerrado) return;
    if (valor) eleccion[campo] = valor; else delete eleccion[campo];
    pintar();
  }
  function pintar() {
    for (const { c, control } of campos) {
      if (datos.compacto) control.value = eleccion[c.id] ?? '';
      else for (const b of control.children) b.setAttribute('aria-pressed', String(b.dataset.id === eleccion[c.id]));
    }
    if (datos.lamina) {
      const dib = datos.lamina(eleccion);
      dib.querySelectorAll('[data-item]').forEach((p) => p.addEventListener('click', () => {
        const { c } = campos.find((x) => x.c.id === p.dataset.item);
        const i = c.opciones.findIndex((o) => o.id === eleccion[c.id]);
        poner(c.id, c.opciones[(i + 1) % c.opciones.length].id);
      }));
      marco.replaceChildren(dib);
    }
    if (datos.lectura) lectura.textContent = datos.lectura(eleccion);
    confirmar.disabled = Object.keys(eleccion).length < campos.length;
  }

  const confirmar = boton('Confirmar', () => {
    cerrado = true;
    confirmar.remove();
    let suma = 0;
    let completos = 0;
    const lista = campos.map(({ c, control, nodo }) => {
      const o = c.opciones.find((x) => x.id === eleccion[c.id]);
      const puntos = puntosDe(o, eleccion);
      const tono = puntos >= c.max ? 'bien' : puntos > 0 ? 'medio' : 'mal';
      suma += puntos;
      if (tono === 'bien') completos += 1; else ctx.error();
      ctx.registrar({ id: `${datos.prefijo}-${c.id}`, puntos, max: c.max });
      if (datos.compacto) control.disabled = true;
      else for (const b of control.children) { b.disabled = true; if (b.dataset.id === o.id) b.classList.add(tono); }
      nodo.classList.add(tono);
      const mejor = c.opciones.find((x) => puntosDe(x, eleccion) >= c.max);
      return h('li', { class: tono === 'mal' ? 'mal' : 'bien' }, h('strong', {}, `${c.nombre}: `), o.porque,
        tono !== 'bien' && mejor ? ` Mejor: ${mejor.texto}. ${mejor.porque}` : '');
    });
    ctx.zona.append(h('ul', { class: 'bitacora' }, lista));
    const max = datos.campos.reduce((t, c) => t + c.max, 0);
    ctx.retro(completos === campos.length ? 'bien' : suma >= max / 2 ? 'medio' : 'mal', `+${Math.round(suma)} de ${Math.round(max)} puntos`, datos.cierre);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });

  ctx.zona.append(datos.ayuda ? h('p', { class: 'ayuda' }, datos.ayuda) : '', datos.lamina ? marco : '', datos.lectura ? lectura : '',
    h('div', { class: `campos-obra${datos.compacto ? ' compacto' : ''}` }, campos.map((x) => x.nodo)));
  ctx.accion(confirmar);
  pintar();
};
