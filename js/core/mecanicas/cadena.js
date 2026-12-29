// Mecánica: convertir unidades armando una cadena de factores unitarios (3 intentos: 100, 60 y 30 %).
import { h, boton, barajar, arrastrable } from '../ui.js';
import { factorIntento } from '../puntuacion.js';
import { resolverCadena, evaluarCadena } from '../evaluacion.js';

const cifra = (n) => n.toLocaleString('es-MX', { maximumSignificantDigits: 6 });

/**
 * datos: { id, max, inicio:{valor,num,den?}, objetivo:{valor,num,den?,texto}, solucion:[texto],
 *          fracciones:[{id,num:[valor,unidad],den:[valor,unidad]}] }
 */
export const cadena = (datos) => (ctx) => {
  let puestas = [];
  let intento = 0;
  let cerrado = false;
  const linea = h('div', { class: 'cadena', 'aria-label': 'Cadena de conversión' });
  const charola = h('div', { class: 'fracciones' });
  const resultado = h('p', { class: 'resultado-cadena', role: 'status' });
  const aviso = h('p', { class: 'ayuda', role: 'status' }, 'Arrastra fracciones a la cadena o tócalas. Toca una de la cadena para quitarla. Tienes 3 intentos.');

  const unidad = (u, tachada) => (u ? (tachada ? h('s', {}, u) : u) : '');
  const renglon = (v, u, tachada) => h('span', {}, `${cifra(v)} `, unidad(u, tachada));

  function pintar() {
    const r = resolverCadena(datos.inicio, puestas);
    const { inicio } = datos;
    linea.replaceChildren(
      h('span', { class: `fraccion dato${inicio.den ? '' : ' simple'}` }, renglon(inicio.valor, inicio.num, r.tachadas.has('n0')),
        inicio.den && h('span', {}, unidad(inicio.den, r.tachadas.has('d0')))),
      ...puestas.flatMap((f, i) => [h('span', { class: 'por' }, '×'),
        h('button', { type: 'button', class: 'fraccion', disabled: cerrado, 'aria-label': `Quitar ${f.num.join(' ')} sobre ${f.den.join(' ')}`, onclick: () => { puestas.splice(i, 1); pintar(); } },
          renglon(...f.num, r.tachadas.has(`n${i + 1}`)), renglon(...f.den, r.tachadas.has(`d${i + 1}`)))]));
    resultado.textContent = `= ${cifra(r.valor)} ${r.num.join('·') || '1'}${r.den.length ? ` / ${r.den.join('·')}` : ''}`;
    for (const f of fracciones) f.nodo.hidden = puestas.includes(f);
    confirmar.disabled = puestas.length === 0;
  }
  const agregar = (f) => { if (!cerrado && !puestas.includes(f)) { puestas.push(f); pintar(); } };

  const fracciones = barajar(datos.fracciones).map((x) => ({ ...x }));
  for (const f of fracciones) {
    f.nodo = h('button', { type: 'button', class: 'fraccion', 'data-id': f.id, 'aria-label': `Agregar ${f.num.join(' ')} sobre ${f.den.join(' ')}`, onclick: () => agregar(f) }, renglon(...f.num), renglon(...f.den));
    arrastrable(f.nodo, { asa: f.nodo, zonas: () => [linea], alSoltar: () => agregar(f), activo: () => !cerrado });
    charola.append(f.nodo);
  }

  const confirmar = boton('Confirmar', () => {
    intento += 1;
    const r = evaluarCadena(datos.inicio, puestas, datos.objetivo);
    if (!r.bien) ctx.error();
    if (!r.bien && intento < 3) {
      ctx.retro('mal', `Intento ${intento} de 3`, r.unidades
        ? 'Las unidades se cancelan, pero alguna fracción no es una igualdad verdadera. Revisa cuánto vale cada lado.'
        : 'Todavía quedan unidades que no son las que buscas. Una unidad solo se cancela si aparece arriba y abajo.');
      aviso.textContent = `Si aciertas ahora obtienes ${Math.round(datos.max * factorIntento(intento + 1))} puntos.`;
      return;
    }
    cerrado = true;
    const puntos = r.bien ? datos.max * factorIntento(intento) : 0;
    ctx.registrar({ id: datos.id, puntos, max: datos.max, intentos: intento });
    confirmar.remove();
    charola.remove();
    aviso.textContent = '';
    pintar();
    ctx.retro(r.bien ? 'bien' : 'mal', r.bien ? `Correcto: +${Math.round(puntos)} puntos` : 'Se agotaron los intentos', datos.objetivo.texto);
    ctx.zona.append(h('div', { class: 'procedimiento' }, h('h2', {}, 'Procedimiento'), datos.solucion.map((l) => h('p', {}, l))));
    ctx.completar();
  }, 'confirmar grande', { disabled: true });

  ctx.zona.append(linea, resultado, charola, aviso);
  ctx.accion(confirmar);
  pintar();
};
