// Mecánica: laboratorio de esfuerzos de una trabe pretensada, con retos.
import { h, s, boton, num, barajar } from '../ui.js';
import { factorIntento } from '../puntuacion.js';
import { esfuerzosTrabe } from '../evaluacion.js';

/**
 * datos: { prefijo, seccion:{b,d}, etapas:[{id,nombre,M}], rangos:{P:[min,max,paso],e:[min,max,paso]},
 *          retos:[{id,puntos,texto,meta:{etapa,P,e},pregunta,opciones:[{id,texto}],correcta,porque}] }
 */
export const esfuerzos = (datos) => (ctx) => {
  const e = { etapa: datos.etapas[0].id, P: 50, e: 5 };
  let actual = 0;
  let intento = 0;
  const croquis = s('svg', { viewBox: '0 0 420 220', class: 'lamina laboratorio', role: 'img', 'aria-label': 'Sección de la trabe y diagrama de esfuerzos' });
  const lectura = h('p', { class: 'lectura fuerte', role: 'status' });
  const reto = h('div', { class: 'evento' });
  const cuerpo = h('div', {});
  const bitacora = h('ul', { class: 'bitacora' });
  const control = (k, nombre, unidad) => {
    const [min, max, step] = datos.rangos[k];
    const valor = h('output', {});
    const r = h('input', { type: 'range', min, max, step, id: `lab-${k}`, 'data-lab': k, oninput: () => { e[k] = Number(r.value); pintar(); } });
    r.value = e[k];
    return { valor, unidad, k, r, nodo: h('label', { class: 'deslizador' }, h('span', {}, nombre), r, valor) };
  };
  const controles = [control('P', 'Fuerza de presfuerzo P', 't'), control('e', 'Excentricidad e', 'cm')];
  const etapas = datos.etapas.map((t) => h('button', { type: 'button', class: 'opcion-marca', 'data-etapa': t.id, onclick: () => { e.etapa = t.id; pintar(); } }, t.nombre));

  function pintar() {
    const etapa = datos.etapas.find((t) => t.id === e.etapa);
    const r = esfuerzosTrabe({ P: e.P, e: e.e, M: etapa.M, ...datos.seccion });
    controles.forEach((c) => { c.valor.textContent = `${num(e[c.k], 1)} ${c.unidad}`; });
    etapas.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.etapa === e.etapa)));
    const escala = (v) => Math.max(-95, Math.min(95, v * 0.62));
    const [a, b] = [escala(r.superior), escala(r.inferior)];
    const cruce = a * b < 0 ? 20 + (180 * a) / (a - b) : null;
    const pol = (pts, v) => s('polygon', { points: pts, fill: v >= 0 ? '#5cb3f5' : '#ff9a8d', stroke: '#16294d', 'stroke-width': 2 });
    croquis.replaceChildren(s('rect', { x: 40, y: 20, width: 90, height: 180, fill: 'url(#g-concreto)', stroke: '#16294d', 'stroke-width': 3 }),
      s('path', { d: 'M30 110h110', stroke: '#6d7a8b', 'stroke-dasharray': '6 4', 'stroke-width': 2 }), s('circle', { cx: 85, cy: 110 + e.e * 3, r: 8, fill: '#e2503f', stroke: '#16294d', 'stroke-width': 2 }),
      ...(cruce === null ? [pol(`270,20 ${270 + a},20 ${270 + b},200 270,200`, a + b)] : [pol(`270,20 ${270 + a},20 270,${cruce}`, a), pol(`270,${cruce} ${270 + b},200 270,200`, b)]),
      s('path', { d: 'M270 12v196', stroke: '#16294d', 'stroke-width': 3 }), s('text', { x: 85, y: 214, class: 'texto-croquis' }, 'Sección'));
    lectura.textContent = `σ superior = ${num(r.superior, 1)} · σ inferior = ${num(r.inferior, 1)} kg/cm² (${r.inferior < 0 ? 'tensión abajo' : 'compresión abajo'})`;
  }

  function mostrar() {
    const t = datos.retos[actual];
    intento = 0;
    reto.replaceChildren(h('strong', {}, `Reto ${actual + 1} de ${datos.retos.length} (${t.puntos} puntos)`), h('p', {}, t.texto));
    cuerpo.replaceChildren();
    comprobar.hidden = false;
  }
  const comprobar = boton('Confirmar', () => {
    const t = datos.retos[actual];
    intento += 1;
    if (e.etapa !== t.meta.etapa || e.P !== t.meta.P || e.e !== t.meta.e) {
      ctx.error();
      if (intento < 3) { cuerpo.replaceChildren(h('p', { class: 'error', role: 'status' }, `Los controles no corresponden al reto. Revisa etapa, P y e. Intento ${intento} de 3.`)); return; }
      Object.assign(e, t.meta);
      controles.forEach((c) => { c.r.value = e[c.k]; });
      pintar();
    }
    const logrado = t.puntos / 2 * (intento < 3 ? factorIntento(intento) : 0);
    comprobar.hidden = true;
    cuerpo.replaceChildren(h('p', { class: 'pregunta' }, t.pregunta), h('div', { class: 'opciones' }, barajar(t.opciones).map((o) => h('button', { type: 'button', class: 'opcion', 'data-id': o.id, onclick: () => responder(t, o, logrado) }, o.texto))));
    cuerpo.scrollIntoView({ block: 'nearest' });
  }, 'confirmar grande');

  function responder(t, o, logrado) {
    const bien = o.id === t.correcta;
    if (!bien) ctx.error();
    ctx.registrar({ id: `${datos.prefijo}-${t.id}`, puntos: logrado + (bien ? t.puntos / 2 : 0), max: t.puntos, intentos: intento });
    bitacora.append(h('li', { class: bien ? 'bien' : 'mal' }, h('strong', {}, `Reto ${actual + 1}: ${t.opciones.find((x) => x.id === t.correcta).texto}. `), t.porque));
    actual += 1;
    if (actual < datos.retos.length) { mostrar(); reto.scrollIntoView({ block: 'nearest' }); return; }
    reto.remove();
    cuerpo.remove();
    comprobar.remove();
    ctx.retro('info', 'Laboratorio terminado', ...datos.cierre);
    ctx.completar();
  }
  ctx.zona.append(reto, h('div', { class: 'marcas' }, etapas), croquis, lectura, controles.map((c) => c.nodo), cuerpo, bitacora);
  ctx.accion(comprobar);
  pintar();
  mostrar();
};
