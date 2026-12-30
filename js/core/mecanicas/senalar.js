// Mecánica: señalar en un dibujo o en una lista todos los elementos que cumplen una condición.
import { h, boton, barajar } from '../ui.js';
import { evaluarSenalado } from '../evaluacion.js';

/** datos: { id, max, ayuda, cierre, lamina?: () => SVG con [data-item], elementos:[{id,texto,correcto,porque}] } */
export const senalar = (datos) => (ctx) => {
  const marcados = new Set();
  let cerrado = false;
  const lamina = datos.lamina?.();
  const puntos = lamina ? [...lamina.querySelectorAll('[data-item]')] : [];
  const elementos = lamina ? datos.elementos : barajar(datos.elementos);
  const botones = elementos.map((e, i) => h('button', { type: 'button', class: 'opcion', 'data-id': e.id, 'aria-pressed': 'false', onclick: () => alternar(e.id) },
    lamina ? `${i + 1}. ${e.texto}` : e.texto));
  puntos.forEach((p) => p.addEventListener('click', () => alternar(p.dataset.item)));
  const aviso = h('p', { class: 'ayuda', role: 'status' }, datos.ayuda);

  function alternar(id) {
    if (cerrado) return;
    if (marcados.has(id)) marcados.delete(id); else marcados.add(id);
    botones.forEach((b) => b.setAttribute('aria-pressed', String(marcados.has(b.dataset.id))));
    puntos.forEach((p) => p.classList.toggle('marcado', marcados.has(p.dataset.item)));
    aviso.textContent = `${marcados.size} ${marcados.size === 1 ? 'marcado' : 'marcados'}. Cada marca de más resta un acierto.`;
    confirmar.disabled = marcados.size === 0;
  }
  const confirmar = boton('Confirmar', () => {
    cerrado = true;
    confirmar.remove();
    const r = evaluarSenalado(marcados, datos.elementos);
    ctx.error(r.demas + r.faltan);
    ctx.registrar({ id: datos.id, puntos: datos.max * r.fraccion, max: datos.max });
    botones.forEach((b) => {
      const e = datos.elementos.find((x) => x.id === b.dataset.id);
      b.disabled = true;
      if (e.correcto || marcados.has(e.id)) b.classList.add(e.correcto === marcados.has(e.id) ? 'bien' : 'mal');
    });
    aviso.textContent = '';
    ctx.zona.append(h('ul', { class: 'bitacora' }, elementos.map((e) => h('li', { class: e.correcto === marcados.has(e.id) ? 'bien' : 'mal' },
      h('strong', {}, `${e.texto}: ${e.correcto ? 'sí' : 'no'}. `), e.porque))));
    ctx.retro(r.fraccion === 1 ? 'bien' : r.fraccion >= 0.5 ? 'medio' : 'mal', `+${Math.round(datos.max * r.fraccion)} de ${datos.max} puntos`, datos.cierre);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });

  ctx.zona.append(aviso, lamina ?? '', h('div', { class: `opciones${datos.elementos.length > 4 ? ' dobles' : ''}` }, botones));
  ctx.accion(confirmar);
};
