// Mecánica: clasificar tarjetas en categorías (arrastrar, tocar o teclado).
import { h, barajar, arrastrable } from '../ui.js';

/** datos: { prefijo, puntosPorTarjeta, ayuda?, zonas:[{id,nombre,definicion}], tarjetas:[{id,texto,zona,porque}] } */
export const clasificar = (datos) => (ctx) => {
  let elegida = null;
  let aciertos = 0;
  let resueltas = 0;
  const nombreZona = (id) => datos.zonas.find((z) => z.id === id).nombre;

  const zonas = datos.zonas.map((z) => h('button', {
    type: 'button', class: 'zona', 'data-id': z.id, onclick: () => elegida && colocar(elegida, z.id),
  }, h('strong', {}, z.nombre), h('small', {}, z.definicion), h('span', { class: 'conteo' })));
  const mazo = h('div', { class: 'mazo' });
  const aviso = h('p', { class: 'ayuda', role: 'status' },
    datos.ayuda ?? 'Arrastra cada tarjeta a su propiedad, o tócala y después toca la propiedad.');
  const bitacora = h('ul', { class: 'bitacora' });

  const elegir = (t) => {
    elegida = elegida === t ? null : t;
    for (const c of mazo.children) c.setAttribute('aria-pressed', String(c === elegida?.nodo));
    zonas.forEach((z) => z.classList.toggle('lista', Boolean(elegida)));
  };

  function colocar(t, zonaId) {
    const bien = t.zona === zonaId;
    if (bien) aciertos += 1; else ctx.error();
    resueltas += 1;
    ctx.registrar({ id: `${datos.prefijo}-${t.id}`, puntos: bien ? datos.puntosPorTarjeta : 0, max: datos.puntosPorTarjeta });
    elegida = null;
    zonas.forEach((z) => z.classList.remove('lista'));
    const conteo = zonas.find((z) => z.dataset.id === t.zona).querySelector('.conteo');
    conteo.textContent += bien ? '●' : '○';
    t.nodo.remove();
    bitacora.prepend(h('li', { class: bien ? 'bien' : 'mal' },
      h('strong', {}, bien ? `Correcto, ${nombreZona(t.zona).toLowerCase()}: ` : `Era ${nombreZona(t.zona).toLowerCase()}: `),
      `«${t.texto}». ${t.porque}`));
    aviso.className = `ayuda ${bien ? 'si' : 'no'}`;
    aviso.textContent = `${resueltas}/${datos.tarjetas.length} · ${bien ? 'Correcto.' : `Era ${nombreZona(t.zona).toLowerCase()}.`} ${t.porque}`;
    if (resueltas === datos.tarjetas.length) {
      ctx.retro(aciertos >= resueltas * 0.75 ? 'bien' : aciertos >= resueltas * 0.5 ? 'medio' : 'mal', `${aciertos} de ${resueltas} correctas`, datos.cierre);
      ctx.completar();
    } else {
      mazo.firstElementChild.focus({ preventScroll: true });
    }
  }

  for (const t of barajar(datos.tarjetas).map((x) => ({ ...x }))) {
    const asa = h('span', { class: 'asa', 'aria-hidden': 'true' }, '⠿');
    t.nodo = h('button', { type: 'button', class: 'tarjeta', 'aria-pressed': 'false', onclick: () => elegir(t) }, asa, h('span', {}, t.texto));
    arrastrable(t.nodo, { asa, zonas: () => zonas, alSoltar: (z) => colocar(t, z.dataset.id) });
    mazo.append(t.nodo);
  }
  ctx.zona.append(h('div', { class: 'clasificador' }, mazo,
    h('div', { class: 'destinos' }, aviso, h('div', { class: `zonas${zonas.length === 4 ? ' dos' : ''}` }, zonas))), bitacora);
};
