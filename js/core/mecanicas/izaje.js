// Mecánica: planear cuántas piezas se izan por maniobra sin pasar la capacidad de la grúa.
import { h, s, boton, num, arrastrable, dato, dibujo } from '../ui.js';
import { cargaIzaje, evaluarIzaje } from '../evaluacion.js';

const MENSAJES = {
  sobrecarga: ['mal', 'Sobrecarga: maniobra cancelada'],
  critico: ['medio', 'Dentro de la tabla, pero sin margen'],
  completo: ['bien', 'Plan de izaje correcto'],
  fraccionado: ['medio', 'Seguro, con maniobras de más'],
};

/** datos: { id, max, piezas, masa, aparejos, capacidad, limite, datos:[...], explica:{sobrecarga,critico,completo,fraccionado}, cierre:[texto] } */
export const izaje = (datos) => (ctx) => {
  const plan = [];
  let enGancho = 0;
  let ocupado = false;
  let cerrado = false;
  const restantes = () => datos.piezas - plan.reduce((a, b) => a + b, 0) - enGancho;

  const viga = (x, y) => s('path', { d: `M${x} ${y}h150v5h-150zM${x} ${y + 11}h150v5h-150zM${x + 4} ${y + 5}h142v6h-142z`, fill: 'url(#g-acero)', stroke: '#16294d', 'stroke-width': 1.5 });
  const haz = s('g', { class: 'carga' });
  const pila = s('g', {});
  const fondo = dibujo('0 0 640 320', `<path d="M0 286h640v34H0z" fill="#c49a6a"/><g stroke="#8a5a06" stroke-width="2.500" fill="url(#g-amarillo)"><path d="M92 60h30v226H92zM40 44h520v18H40zM92 44l15-34 15 34z"/>
    <path d="M107 10L40 44M107 10l330 34M92 90l30 28-30 28 30 28-30 28 30 28-30 28M150 62l14-18 14 18 14-18 14 18 14-18 14 18 14-18 14 18 14-18 14 18 14-18 14 18 14-18 14 18 14-18 14 18 14-18 14 18 14-18 14 18" fill="none"/></g>
    <path d="M36 62h44v34H36z" fill="url(#g-sombra)" stroke="#16294d" stroke-width="2"/><path d="M122 70h34v34h-34z" fill="#bfe3fb" stroke="#16294d" stroke-width="2.500"/><path d="M500 62v230M520 170h90v116h-90z" stroke="#7a8696" stroke-width="0" fill="url(#g-concreto)"/><path d="M516 166h98v10h-98z" fill="url(#g-sombra)"/>`);
  fondo.append(pila, haz);
  const marco = h('div', { class: 'grua-marco' }, fondo);
  const lectura = h('strong', {});
  const barra = h('i', {});
  const aviso = h('p', { class: 'lectura', role: 'status' }, 'Engancha perfiles y confirma cada maniobra.');
  const bitacora = h('ul', { class: 'bitacora' });

  function pintar() {
    const carga = enGancho ? cargaIzaje(enGancho, datos) : 0;
    const uso = carga / datos.capacidad;
    haz.replaceChildren(s('path', { d: `M400 62V${enGancho ? 128 : 150}`, stroke: '#16294d', 'stroke-width': 3 }),
      s('path', { d: enGancho ? 'M400 126L335 158M400 126L465 158' : 'M400 150v8q0 12-10 12t-10-9', fill: 'none', stroke: '#16294d', 'stroke-width': 4, 'stroke-linecap': 'round' }),
      ...Array.from({ length: enGancho }, (_, i) => viga(325, 158 + i * 12)));
    pila.replaceChildren(...Array.from({ length: restantes() }, (_, i) => viga(170, 270 - i * 14)));
    lectura.textContent = `${num(carga)} kg de ${num(datos.capacidad)} kg (${num(uso * 100)} %)`;
    barra.style.width = `${Math.min(100, uso * 100)}%`;
    barra.className = uso > 1 ? 'm-mal' : uso > datos.limite ? 'm-medio' : 'm-bien';
    poner.disabled = ocupado || cerrado || restantes() === 0;
    quitar.disabled = ocupado || cerrado || enGancho === 0;
    izar.disabled = ocupado || cerrado || enGancho === 0;
    cuenta.textContent = `En el gancho: ${enGancho} · En el patio: ${restantes()}`;
  }
  const mover = (d) => { if (!ocupado && !cerrado && enGancho + d >= 0 && restantes() - d >= 0) { enGancho += d; pintar(); } };

  const asa = h('span', { class: 'asa', 'aria-hidden': 'true' }, '⠿');
  const poner = h('button', { type: 'button', class: 'tarjeta', onclick: () => mover(1) }, asa, h('span', {}, `Enganchar un perfil (${num(datos.masa, 1)} kg)`));
  arrastrable(poner, { asa, zonas: () => [marco], alSoltar: () => mover(1), activo: () => !poner.disabled });
  const quitar = boton('Quitar uno', () => mover(-1), 'secundario chico');
  const cuenta = h('strong', {});

  const izar = boton('Confirmar izaje', () => {
    const n = enGancho;
    const carga = cargaIzaje(n, datos);
    plan.push(n);
    enGancho = 0;
    bitacora.append(h('li', { class: carga > datos.capacidad ? 'mal' : 'bien' }, `Maniobra ${plan.length}: ${n} ${n === 1 ? 'perfil' : 'perfiles'} × ${num(datos.masa, 1)} + ${datos.aparejos} = ${num(carga)} kg, ${num((100 * carga) / datos.capacidad)} % de la capacidad.`));
    if (carga > datos.capacidad) { enGancho = n; plan.pop(); marco.classList.add('alarma'); terminar([...plan, n]); return; }
    if (restantes() === 0) { terminar(plan); return; }
    enGancho = n; plan.pop(); ocupado = true; pintar(); marco.classList.add('izando');
    aviso.textContent = 'Izando…';
    setTimeout(() => {
      marco.classList.remove('izando');
      plan.push(n); enGancho = 0; ocupado = false;
      aviso.textContent = `Maniobra terminada. Faltan ${restantes()} perfiles por subir.`;
      pintar();
    }, 800);
  }, 'confirmar grande');

  function terminar(final) {
    cerrado = true;
    pintar();
    izar.remove();
    patio.remove();
    aviso.textContent = '';
    const r = evaluarIzaje(final, datos);
    const puntos = datos.max * r.fraccion;
    if (r.tipo !== 'completo') ctx.error();
    ctx.registrar({ id: datos.id, puntos, max: datos.max });
    const [tono, titulo] = MENSAJES[r.tipo];
    ctx.retro(tono, `${titulo}: +${Math.round(puntos)} de ${datos.max} puntos`, datos.explica[r.tipo], ...datos.cierre);
    ctx.completar();
  }

  const patio = h('div', { class: 'patio' }, poner, quitar, cuenta);
  ctx.zona.append(h('ul', { class: 'datos' }, datos.datos.map((d) => h('li', {}, dato(d)))), marco,
    h('div', { class: 'medidor' }, 'Medidor de carga: ', lectura, h('div', { class: 'barra-llena' }, barra)), patio, aviso, bitacora);
  ctx.accion(izar);
  pintar();
};
