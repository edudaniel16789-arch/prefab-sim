// Mecánica: girar tablas para que la fibra corra a lo largo del claro.
import { h, boton, dibujo } from '../ui.js';

const APOYOS = {
  horizontal: '<path d="M14 40h24v84H14zM162 40h24v84h-24z" fill="url(#g-concreto)" stroke="#16294d" stroke-width="2.500"/><path d="M40 138h120M40 132v12M160 132v12" stroke="#a3241b" stroke-width="3"/>',
  vertical: '<path d="M55 4h90v18H55zM55 128h90v18H55z" fill="url(#g-concreto)" stroke="#16294d" stroke-width="2.500"/><path d="M172 24v102M166 24h12M166 126h12" stroke="#a3241b" stroke-width="3"/>',
};
// Tabla cuadrada para que el giro cambie solo la dirección de la fibra.
const TABLA = `<g class="veta"><rect x="48" y="23" width="104" height="104" rx="4" fill="url(#g-madera)" stroke="#6d4517" stroke-width="3"/><g fill="none" stroke="#8a5420" stroke-width="2.500" stroke-linecap="round">${
  [34, 46, 58, 70, 82, 94, 106, 118].map((y, i) => `<path d="M54 ${y}q24 ${i % 2 ? 6 : -6} 46 0t46 0"/>`).join('')}</g></g>`;

/** datos: { prefijo, porque, cierre, tablas:[{id,nombre,claro:'horizontal'|'vertical',girada:boolean,puntos}] } — sin girar, la fibra es horizontal. */
export const veta = (datos) => (ctx) => {
  const tablas = datos.tablas.map((t) => {
    const svg = dibujo('0 0 200 150', APOYOS[t.claro] + TABLA);
    const fibra = h('p', { class: 'ayuda', role: 'status' });
    const x = { t, girada: t.girada };
    const pintar = () => {
      svg.querySelector('.veta').style.transform = `rotate(${x.girada ? 90 : 0}deg)`;
      fibra.textContent = `Claro ${t.claro}. Fibra ${x.girada ? 'vertical' : 'horizontal'}.`;
    };
    x.boton = boton('Girar', () => { x.girada = !x.girada; pintar(); }, 'secundario chico', { 'aria-label': `Girar ${t.nombre}` });
    x.nodo = h('div', { class: 'tabla-veta' }, h('h2', {}, t.nombre), svg, fibra, x.boton);
    pintar();
    return x;
  });

  const confirmar = boton('Confirmar', () => {
    confirmar.remove();
    let aciertos = 0;
    for (const x of tablas) {
      const bien = x.girada === (x.t.claro === 'vertical');
      if (bien) aciertos += 1; else ctx.error();
      x.boton.remove();
      x.nodo.classList.add(bien ? 'bien' : 'mal');
      x.nodo.append(h('strong', {}, bien ? 'Correcta' : 'Fibra atravesada: se puede partir'));
      ctx.registrar({ id: `${datos.prefijo}-${x.t.id}`, puntos: bien ? x.t.puntos : 0, max: x.t.puntos });
    }
    ctx.retro(aciertos === tablas.length ? 'bien' : aciertos ? 'medio' : 'mal', `${aciertos} de ${tablas.length} tablas bien orientadas`, datos.porque, datos.cierre);
    ctx.completar();
  }, 'confirmar grande');

  ctx.zona.append(h('p', { class: 'ayuda' }, 'La línea roja marca el claro entre apoyos. Gira cada tabla y confirma.'), h('div', { class: 'tablas-veta' }, tablas.map((x) => x.nodo)));
  ctx.accion(confirmar);
};
