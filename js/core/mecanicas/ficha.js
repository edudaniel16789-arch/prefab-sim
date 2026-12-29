// Mecánica: examinar muestras con herramientas y llenar su ficha perceptual.
import { h, boton, arrastrable } from '../ui.js';

/**
 * datos: { prefijo, max, cierre:[texto], herramientas:[{id,nombre}],
 *          campos:[{id,nombre,opciones:[texto],requiere?:idHerramienta}],
 *          muestras:[{id,nombre,dibujo:()=>SVG,observa:{herramienta:texto},valores:{campo:texto}}] }
 */
export const ficha = (datos) => (ctx) => {
  let herramienta = null;
  const total = datos.muestras.length * datos.campos.length;
  const valor = datos.max / total;
  const charola = h('div', { class: 'etiquetas' });

  const muestras = datos.muestras.map((m) => {
    const observacion = h('p', { class: 'observacion', role: 'status' }, 'Usa una herramienta sobre esta muestra.');
    const campos = datos.campos.map((c) => {
      const lista = h('select', { disabled: Boolean(c.requiere), onchange: revisarAvance }, h('option', { value: '' }, c.requiere ? 'Falta examinar' : 'Elige…'),
        c.opciones.map((o) => h('option', { value: o }, o)));
      return { c, lista, fila: h('label', {}, c.nombre, lista) };
    });
    const nodo = h('section', { class: 'muestra', 'data-id': m.id, onclick: (e) => { if (herramienta && !e.target.closest('label')) usar(herramienta); } },
      h('h2', {}, m.nombre), m.dibujo(), observacion, campos.map((x) => x.fila));
    const usar = (id) => {
      observacion.textContent = m.observa[id];
      for (const x of campos.filter((y) => y.c.requiere === id)) {
        x.lista.disabled = false;
        x.lista.options[0].textContent = 'Elige…';
      }
      elegir(null);
    };
    return { m, nodo, campos, usar };
  });

  function elegir(id) {
    herramienta = id;
    for (const b of charola.children) b.setAttribute('aria-pressed', String(b.dataset.id === id));
  }
  function revisarAvance() {
    confirmar.disabled = muestras.some((x) => x.campos.some((y) => !y.lista.value));
  }

  for (const t of datos.herramientas) {
    const asa = h('span', { class: 'asa', 'aria-hidden': 'true' }, '⠿');
    const b = h('button', { type: 'button', class: 'tarjeta', 'data-id': t.id, 'aria-pressed': 'false', onclick: () => elegir(herramienta === t.id ? null : t.id) }, asa, h('span', {}, t.nombre));
    arrastrable(b, { asa, zonas: () => muestras.map((x) => x.nodo), alSoltar: (z) => muestras.find((x) => x.nodo === z).usar(t.id) });
    charola.append(b);
  }
  // Con teclado: cada muestra ofrece un botón para aplicar la herramienta elegida.
  for (const x of muestras) {
    x.nodo.querySelector('.observacion').after(boton('Usar aquí la herramienta elegida', (e) => {
      e.stopPropagation();
      if (herramienta) x.usar(herramienta);
      else x.nodo.querySelector('.observacion').textContent = 'Primero elige una herramienta de arriba.';
    }, 'secundario chico'));
  }

  const confirmar = boton('Confirmar', () => {
    confirmar.remove();
    charola.remove();
    let aciertos = 0;
    for (const x of muestras) {
      x.nodo.querySelector('.boton').remove();
      for (const { c, lista, fila } of x.campos) {
        const bien = lista.value === x.m.valores[c.id];
        if (bien) aciertos += 1; else { ctx.error(); fila.append(h('em', {}, `Era: ${x.m.valores[c.id]}`)); }
        fila.classList.add(bien ? 'bien' : 'mal');
        lista.disabled = true;
        ctx.registrar({ id: `${datos.prefijo}-${x.m.id}-${c.id}`, puntos: bien ? valor : 0, max: valor });
      }
    }
    ctx.retro(aciertos === total ? 'bien' : aciertos >= total / 2 ? 'medio' : 'mal', `${aciertos} de ${total} campos correctos: +${Math.round(aciertos * valor)} puntos`, ...datos.cierre);
    ctx.completar();
  }, 'confirmar grande', { disabled: true });

  ctx.zona.append(h('p', { class: 'ayuda' }, 'Arrastra una herramienta a la muestra, o toca la herramienta y después la muestra. Cada una habilita su campo en la ficha.'),
    charola, h('div', { class: 'muestras' }, muestras.map((x) => x.nodo)));
  ctx.accion(confirmar);
};
