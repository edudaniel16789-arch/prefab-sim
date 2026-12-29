// Mecánica: elegir materiales para piso, muros y plafón, con el tiempo de reverberación en vivo (Sabine).
import { h, s, boton, barajar, num, arrastrable, supuesto } from '../ui.js';
import { reverberacion } from '../evaluacion.js';

const FORMAS = {
  techo: 'M0 0H420L320 72H100z',
  muros: 'M0 0L100 72V218L0 300zM420 0L320 72V218L420 300zM100 72H320V218H100z',
  piso: 'M0 300L100 218H320L420 300z',
};
const ROTULOS = { techo: [210, 42], muros: [210, 120], piso: [210, 272] };

/**
 * datos: { prefijo, sala:{volumen, superficies:{piso,muros,techo}}, alfas:{piso,muros,techo}, nota, cierre,
 *          zonas:[{id:'piso'|'muros'|'techo',nombre,max,opciones:[{id,nombre,puntos,color,alfa?,porque}]}] }
 */
export const aula = (datos) => (ctx) => {
  const puestas = {};
  let cerrado = false;
  const aviso = h('p', { class: 'ayuda', role: 'status' }, 'Arrastra cada material a su lugar en el aula, o tócalo para colocarlo.');
  const formas = Object.fromEntries(datos.zonas.map((z) => [z.id, s('path', { d: FORMAS[z.id], class: 'aula-zona', fill: '#d5dbe3', 'data-zona': z.id })]));
  const rotulos = Object.fromEntries(datos.zonas.map((z) => [z.id, s('text', { x: ROTULOS[z.id][0], y: ROTULOS[z.id][1] }, z.nombre)]));
  const vista = s('svg', { viewBox: '0 0 420 300', class: 'aula-vista', role: 'img', 'aria-label': 'Aula de 8 por 6 por 3 metros' },
    formas.techo, formas.muros, formas.piso,
    s('g', { 'pointer-events': 'none', stroke: '#16294d', 'stroke-width': 2 },
      s('rect', { x: 145, y: 132, width: 130, height: 48, fill: '#2f6b4f' }), s('path', { d: 'M150 238h50l6 14h-64zM222 238h50l8 14h-64z', fill: 'url(#g-madera)' }),
      s('path', { d: 'M24 86L76 112V178L24 196z', fill: '#bfe3fb' })),
    Object.values(rotulos));
  const lectura = h('strong', {});
  const barra = h('i', {});

  function pintar() {
    const alfas = { ...datos.alfas };
    for (const [zona, o] of Object.entries(puestas)) {
      formas[zona].setAttribute('fill', o.color);
      if (o.alfa !== undefined) alfas[zona] = o.alfa;
    }
    const t = reverberacion(datos.sala, alfas);
    lectura.textContent = `${num(t, 2)} s`;
    barra.style.width = `${Math.min(100, (t / 5) * 100)}%`;
    barra.className = t < 1 ? 'm-bien' : t < 2 ? 'm-medio' : 'm-mal';
    for (const z of datos.zonas) for (const o of z.opciones) nodos.get(o).setAttribute('aria-pressed', String(puestas[z.id] === o));
    confirmar.disabled = Object.keys(puestas).length < datos.zonas.length;
  }
  function colocar(z, o) {
    if (cerrado) return;
    puestas[z.id] = o;
    aviso.textContent = `${z.nombre}: ${o.nombre}.`;
    pintar();
  }

  const nodos = new Map();
  const lista = h('div', { class: 'materiales' }, datos.zonas.map((z) => h('div', {}, h('h2', {}, `${z.nombre} (${z.max} puntos)`),
    h('div', { class: 'mazo' }, barajar(z.opciones).map((o) => {
      const asa = h('span', { class: 'asa', 'aria-hidden': 'true' }, '⠿');
      const b = h('button', { type: 'button', class: 'tarjeta', 'aria-pressed': 'false', onclick: () => colocar(z, o) }, asa, h('span', {}, o.nombre));
      arrastrable(b, { asa, activo: () => !cerrado, zonas: () => Object.values(formas), alSoltar: (f) => {
        if (f.dataset.zona === z.id) colocar(z, o);
        else aviso.textContent = `Ese acabado es para ${z.nombre.toLowerCase()}. Suéltalo ahí.`;
      } });
      nodos.set(o, b);
      return b;
    })))));

  const confirmar = boton('Confirmar', () => {
    cerrado = true;
    confirmar.remove();
    lista.remove();
    aviso.textContent = '';
    let puntos = 0;
    ctx.zona.append(h('ul', { class: 'bitacora' }, datos.zonas.map((z) => {
      const o = puestas[z.id];
      puntos += o.puntos;
      if (o.puntos < z.max) ctx.error();
      ctx.registrar({ id: `${datos.prefijo}-${z.id}`, puntos: o.puntos, max: z.max });
      return h('li', { class: o.puntos === z.max ? 'bien' : 'mal' }, h('strong', {}, `${z.nombre}, ${o.nombre}: +${o.puntos} de ${z.max}. `), o.porque);
    })));
    const max = datos.zonas.reduce((t, z) => t + z.max, 0);
    ctx.retro(puntos === max ? 'bien' : puntos >= max / 2 ? 'medio' : 'mal', `+${puntos} de ${max} puntos`, datos.cierre);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });

  ctx.zona.append(h('div', { class: 'aula' }, h('div', {}, vista,
    h('div', { class: 'medidor' }, 'Tiempo de reverberación: ', lectura, h('div', { class: 'barra-llena' }, barra)),
    h('p', { class: 'nota' }, supuesto(), ` ${datos.nota}`), aviso), lista));
  ctx.accion(confirmar);
  pintar();
};
