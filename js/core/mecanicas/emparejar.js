// Mecánica: asignar una etiqueta a cada elemento (arrastrar, tocar o teclado).
import { h, boton, barajar, arrastrable } from '../ui.js';

/**
 * datos: { prefijo, ayuda, cierre, etiquetas:[{id,nombre}], ciega?, fijo?, ancho?,
 *          elementos:[{id,titulo,texto?,pistas?:[texto],acepta:[idEtiqueta],puntos,porque}],
 *          lamina?: () => SVG }   En la lámina, los grupos con data-item reciben etiquetas igual que las tarjetas.
 * Cada etiqueta se usa una vez; pueden sobrar etiquetas (distractores).
 */
export const emparejar = (datos) => (ctx) => {
  const puestas = {}; // id del elemento → etiqueta
  let elegida = null;
  let cerrado = false;
  const elementos = datos.fijo ? datos.elementos : barajar(datos.elementos);
  const etiquetas = barajar(datos.etiquetas).map((x) => ({ ...x }));
  const charola = h('div', { class: 'etiquetas' });
  const aviso = h('p', { class: 'ayuda', role: 'status' }, datos.ayuda);

  const tarjetas = new Map(elementos.map((el) => {
    const hueco = h('span', { class: 'hueco' }, 'Coloca aquí');
    const nodo = h('button', { type: 'button', class: `pareja${datos.ciega ? ' ciega' : ''}`, 'data-item': el.id, onclick: () => tocar(el.id) },
      h('strong', {}, el.titulo), el.texto && h('span', {}, el.texto),
      el.pistas && h('span', { class: 'pistas-tacto' }, el.pistas.map((p) => h('span', {}, p))), hueco);
    return [el.id, { el, nodo, hueco }];
  }));
  const lamina = datos.lamina?.();
  const puntos = lamina ? [...lamina.querySelectorAll('[data-item]')] : [];
  puntos.forEach((p) => p.addEventListener('click', () => tocar(p.dataset.item)));
  const destinos = () => [...[...tarjetas.values()].map((t) => t.nodo), ...puntos];

  function elegir(et) {
    if (cerrado) return;
    elegida = elegida === et ? null : et;
    pintar();
  }
  function tocar(id) {
    if (cerrado) return;
    if (elegida) colocar(id, elegida);
    else if (puestas[id]) { delete puestas[id]; pintar(); } else aviso.textContent = 'Primero elige una etiqueta de arriba y después toca dónde va.';
  }
  function colocar(id, et) {
    for (const k of Object.keys(puestas)) if (puestas[k] === et) delete puestas[k];
    puestas[id] = et;
    elegida = null;
    const faltan = elementos.length - Object.keys(puestas).length;
    aviso.textContent = faltan ? `${et.nombre}: colocada. ${faltan === 1 ? 'Falta 1.' : `Faltan ${faltan}.`}` : 'Todo asignado. Revisa y confirma.';
    pintar();
  }

  function pintar() {
    const usadas = new Set(Object.values(puestas));
    for (const et of etiquetas) {
      et.nodo.hidden = usadas.has(et);
      et.nodo.setAttribute('aria-pressed', String(et === elegida));
    }
    for (const [id, t] of tarjetas) {
      t.hueco.textContent = puestas[id]?.nombre ?? 'Coloca aquí';
      t.hueco.classList.toggle('lleno', Boolean(puestas[id]));
      t.nodo.classList.toggle('lista', Boolean(elegida));
    }
    confirmar.disabled = Object.keys(puestas).length < elementos.length;
  }

  for (const et of etiquetas) {
    const asa = h('span', { class: 'asa', 'aria-hidden': 'true' }, '⠿');
    et.nodo = h('button', { type: 'button', class: 'tarjeta', 'aria-pressed': 'false', onclick: () => elegir(et) }, asa, h('span', {}, et.nombre));
    arrastrable(et.nodo, { asa, zonas: destinos, activo: () => !cerrado, alSoltar: (z) => colocar(z.dataset.item, et) });
    charola.append(et.nodo);
  }

  const confirmar = boton('Confirmar', () => {
    cerrado = true;
    confirmar.remove();
    charola.remove();
    aviso.textContent = '';
    let aciertos = 0;
    for (const [id, t] of tarjetas) {
      const bien = t.el.acepta.includes(puestas[id].id);
      if (bien) aciertos += 1; else ctx.error();
      ctx.registrar({ id: `${datos.prefijo}-${id}`, puntos: bien ? t.el.puntos : 0, max: t.el.puntos });
      t.nodo.disabled = true;
      t.nodo.classList.remove('lista');
      t.nodo.classList.add(bien ? 'bien' : 'mal');
      const correcta = t.el.acepta.map((a) => datos.etiquetas.find((x) => x.id === a).nombre).join(' o ');
      t.hueco.textContent = bien ? `Correcto: ${puestas[id].nombre}` : `Era: ${correcta}`;
    }
    ctx.zona.append(h('ul', { class: 'bitacora' }, elementos.map((el) => h('li', { class: el.acepta.includes(puestas[el.id].id) ? 'bien' : 'mal' },
      h('strong', {}, `${el.titulo}: `), el.porque))));
    ctx.retro(aciertos === elementos.length ? 'bien' : aciertos >= elementos.length / 2 ? 'medio' : 'mal', `${aciertos} de ${elementos.length} correctas`, datos.cierre);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });

  ctx.zona.append(charola, aviso, lamina ?? '', h('div', { class: `parejas${datos.ancho ? ' ancho' : ''}` }, [...tarjetas.values()].map((t) => t.nodo)));
  ctx.accion(confirmar);
  pintar();
};
