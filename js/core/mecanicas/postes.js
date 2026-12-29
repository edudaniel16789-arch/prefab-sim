// Mecánica: colocar postes sobre un muro a escala (1 unidad SVG = 1 cm) y después un refuerzo.
import { h, s, boton, num, sonar, arrastrable } from '../ui.js';
import { evaluarPostes, iman, postesNecesarios } from '../evaluacion.js';

/**
 * datos: { idPostes, idRefuerzo, maxPostes, maxRefuerzo, largo, alto, separacion, explicacion:[texto],
 *          refuerzo:{ aviso, zona:{x,y,ancho,alto}, porque } }   (medidas en cm)
 */
export const postes = (datos) => (ctx) => {
  const { largo, alto, separacion } = datos;
  let lista = [];
  let cursor = { x: 0, y: alto / 2 };
  let elegido = null;
  let fase = 'postes';
  let fallosRefuerzo = 0;

  const capaPostes = s('g', {});
  const capaCotas = s('g', {});
  const capaRefuerzo = s('g', {});
  const guia = s('g', { class: 'guia' });
  const svg = s('svg', {
    viewBox: `-24 -44 ${largo + 48} ${alto + 92}`, class: 'muro', tabindex: '0', role: 'group',
    'aria-label': `Muro de ${largo / 100} por ${alto / 100} metros. Flechas para mover el cursor, Enter para colocar, Suprimir para quitar.`,
  },
  s('rect', { x: 0, y: 0, width: largo, height: alto, class: 'muro-fondo' }),
  s('rect', { x: -10, y: -8, width: largo + 20, height: 8, class: 'm-canal' }),
  s('rect', { x: -10, y: alto, width: largo + 20, height: 8, class: 'm-canal' }),
  regla(), capaCotas, capaPostes, capaRefuerzo, guia);
  const marco = h('div', { class: 'muro-marco' }, svg);
  const lectura = h('p', { class: 'lectura', role: 'status' }, 'Toca el muro para colocar el primer poste.');

  function regla() {
    const g = s('g', { class: 'regla' });
    for (let x = 0; x <= largo; x += 10) {
      g.append(s('line', { x1: x, x2: x, y1: alto + 10, y2: alto + (x % 100 === 0 ? 24 : 16) }));
      if (x % 100 === 0) g.append(s('text', { x, y: alto + 42 }, `${x / 100} m`));
    }
    return g;
  }

  // ── Coordenadas y dibujo ──
  const aMuro = (ev) => {
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return { x: Math.min(largo, Math.max(0, p.x)), y: Math.min(alto, Math.max(0, p.y)) };
  };
  const otros = () => lista.filter((_, i) => i !== elegido);
  const conIman = (x) => iman(x, otros(), datos);

  function pintar() {
    const orden = [...lista].sort((a, b) => a - b);
    capaPostes.replaceChildren(...lista.map((x, i) => s('g', { class: `poste${i === elegido ? ' elegido' : ''}` },
      s('rect', { x: x - 3, y: 0, width: 6, height: alto }))));
    capaCotas.replaceChildren(...orden.slice(1).map((x, i) => {
      const claro = x - orden[i];
      return s('g', { class: `cota${claro > separacion + 1 || claro < 5 ? ' mal' : ''}` },
        s('line', { x1: orden[i] + 4, x2: x - 4, y1: -18, y2: -18 }),
        s('text', { x: (x + orden[i]) / 2, y: -24 }, String(Math.round(claro))));
    }));
    contador.textContent = `${lista.length} ${lista.length === 1 ? 'poste' : 'postes'}`;
    controles.querySelectorAll('button').forEach((b) => { b.disabled = elegido === null; });
    revisar.disabled = lista.length === 0;
  }

  function describir(x) {
    const previos = lista.filter((p, i) => p < x && i !== elegido);
    return previos.length ? `Posición ${num(x / 100, 2)} m, a ${num(x - Math.max(...previos))} cm del poste anterior.`
      : `Posición ${num(x / 100, 2)} m desde el extremo izquierdo.`;
  }

  function dibujarGuia(x, y) {
    if (fase === 'refuerzo') {
      const { ancho, alto: a } = datos.refuerzo.zona;
      guia.replaceChildren(s('rect', { x: x - ancho / 2, y: y - a / 2, width: ancho, height: a, class: 'pieza-refuerzo' }));
    } else if (fase === 'postes') {
      guia.replaceChildren(s('line', { x1: x, x2: x, y1: 0, y2: alto }));
      lectura.textContent = describir(x);
    }
  }

  // ── Postes ──
  function agregar(x) {
    lista.push(x);
    elegido = null;
    sonar('paso');
    pintar();
    lectura.textContent = `Poste ${lista.length} colocado. ${describir(x)}`;
  }
  function tocar(p) {
    if (fase === 'refuerzo') { colocarRefuerzo(p); return; }
    if (fase !== 'postes') return;
    const cerca = lista.findIndex((x) => Math.abs(x - p.x) <= 16);
    if (cerca >= 0) {
      elegido = elegido === cerca ? null : cerca;
      pintar();
      lectura.textContent = elegido === null ? 'Selección cancelada.' : `Poste elegido. ${describir(lista[cerca])}`;
    } else {
      elegido = null;
      agregar(conIman(p.x));
    }
  }
  const empujar = (d) => {
    if (elegido === null) return;
    lista[elegido] = Math.min(largo, Math.max(0, lista[elegido] + d));
    pintar();
    lectura.textContent = describir(lista[elegido]);
  };
  const quitar = () => {
    if (elegido === null) return;
    lista.splice(elegido, 1);
    elegido = null;
    pintar();
    lectura.textContent = 'Poste retirado.';
  };

  // Arrastre de postes ya colocados (mouse). En táctil: tocar y usar los botones.
  let arrastre = null;
  svg.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType !== 'mouse' || ev.button !== 0 || fase !== 'postes') return;
    const p = aMuro(ev);
    const i = lista.findIndex((x) => Math.abs(x - p.x) <= 8);
    if (i >= 0) { arrastre = { i, x0: ev.clientX, movio: false }; svg.setPointerCapture(ev.pointerId); }
  });
  svg.addEventListener('pointermove', (ev) => {
    const p = aMuro(ev);
    if (arrastre) {
      if (!arrastre.movio && Math.abs(ev.clientX - arrastre.x0) < 4) return;
      arrastre.movio = true;
      elegido = arrastre.i;
      lista[elegido] = conIman(p.x);
      pintar();
      lectura.textContent = describir(lista[elegido]);
    } else if (ev.pointerType === 'mouse') {
      dibujarGuia(fase === 'postes' ? conIman(p.x) : p.x, p.y);
    }
  });
  svg.addEventListener('pointerup', () => { if (arrastre && !arrastre.movio) arrastre = null; });
  svg.addEventListener('pointerleave', () => guia.replaceChildren());
  svg.addEventListener('click', (ev) => {
    if (arrastre) { arrastre = null; return; } // termina un arrastre, no es un toque
    tocar(aMuro(ev));
  });
  svg.addEventListener('keydown', (ev) => {
    const paso = ev.shiftKey ? 1 : 10;
    const d = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[ev.key];
    if (d) {
      cursor = { x: Math.min(largo, Math.max(0, cursor.x + d[0])), y: Math.min(alto, Math.max(0, cursor.y + d[1])) };
      dibujarGuia(fase === 'postes' ? conIman(cursor.x) : cursor.x, cursor.y);
    } else if (ev.key === 'Enter' || ev.key === ' ') tocar(cursor);
    else if (ev.key === 'Delete' || ev.key === 'Backspace') quitar();
    else return;
    ev.preventDefault();
  });

  // ── Piezas y controles ──
  const pieza = (texto, clase, alSoltar) => {
    const asa = h('span', { class: 'asa', 'aria-hidden': 'true' }, '⠿');
    const p = h('div', { class: `tarjeta pieza ${clase}` }, asa, h('span', {}, texto));
    arrastrable(p, { asa, zonas: () => [marco], alSoltar: (_, ev) => alSoltar(aMuro(ev)) });
    return p;
  };
  const contador = h('strong', {}, '0 postes');
  const controles = h('div', { class: 'controles-poste' },
    boton('◀ 1 cm', () => empujar(-1), 'secundario chico'), boton('1 cm ▶', () => empujar(1), 'secundario chico'),
    boton('Quitar', quitar, 'secundario chico'));
  const caja = h('div', { class: 'almacen' },
    pieza('Poste metálico de 6.35 cm', 'pieza-poste', (p) => { elegido = null; agregar(conIman(p.x)); }), contador, controles);

  const revisar = boton('Revisar postes', () => {
    fase = 'pausa';
    elegido = null;
    const r = evaluarPostes(lista, datos);
    const puntos = datos.maxPostes * r.fraccion;
    ctx.registrar({ id: datos.idPostes, puntos, max: datos.maxPostes });
    const errores = [];
    if (r.sinExtremos) errores.push('Falta un poste en un extremo del muro: ahí el panel queda sin apoyo.');
    if (r.excedidos) errores.push(`${r.excedidos} ${r.excedidos === 1 ? 'claro pasa' : 'claros pasan'} de ${separacion} cm: el panel se flexiona y se agrietan las juntas.`);
    if (r.duplicados) errores.push(`${r.duplicados} ${r.duplicados === 1 ? 'poste está duplicado' : 'postes están duplicados'}: gasta material sin aportar.`);
    if (r.sobrantes) errores.push(`Sobran ${r.sobrantes}: con ${postesNecesarios(largo, separacion)} postes basta.`);
    ctx.error(errores.length);
    ctx.retro(r.fraccion > 0.97 ? 'bien' : r.fraccion > 0.6 ? 'medio' : 'mal', `Postes: +${Math.round(puntos)} de ${datos.maxPostes} puntos`,
      errores.length ? h('ul', {}, errores.map((t) => h('li', {}, t))) : 'Separación correcta en todo el muro.', ...datos.explicacion);
    // El montaje sigue sobre una estructura correcta, para no arrastrar el error.
    lista = Array.from({ length: postesNecesarios(largo, separacion) }, (_, i) => Math.min(i * separacion, largo));
    pintar();
    iniciarRefuerzo();
  }, 'grande', { disabled: true });

  // ── Evento: refuerzo oculto ──
  function iniciarRefuerzo() {
    fase = 'refuerzo';
    guia.replaceChildren();
    const { zona } = datos.refuerzo;
    capaRefuerzo.replaceChildren(
      s('rect', { x: zona.x, y: zona.y, width: zona.ancho, height: zona.alto, class: 'zona-refuerzo' }),
      s('text', { x: zona.x + zona.ancho / 2, y: zona.y - 8, class: 'texto-zona' }, 'Televisión'));
    cursor = { x: 0, y: alto / 2 };
    revisar.parentNode.remove();
    const aviso = h('div', { class: 'evento' }, h('strong', {}, 'Evento en obra'), h('p', {}, datos.refuerzo.aviso));
    marco.before(aviso);
    caja.replaceChildren(pieza('Refuerzo oculto', 'pieza-tabla', colocarRefuerzo));
    lectura.textContent = 'Arrastra el refuerzo a la zona marcada, o toca el centro de la zona.';
    marco.scrollLeft = Math.max(0, (zona.x / largo) * marco.scrollWidth - 40);
    aviso.scrollIntoView({ block: 'nearest' });
  }

  function colocarRefuerzo(p) {
    if (fase !== 'refuerzo') return;
    const { zona, porque } = datos.refuerzo;
    const cx = zona.x + zona.ancho / 2;
    const cy = zona.y + zona.alto / 2;
    const bien = Math.abs(p.x - cx) <= zona.ancho / 2 && Math.abs(p.y - cy) <= zona.alto / 2 + 5;
    if (!bien) {
      fallosRefuerzo += 1;
      ctx.error();
      sonar('mal');
      if (fallosRefuerzo < 3) {
        lectura.textContent = 'Ahí no quedará detrás de la televisión. Centra el refuerzo en la zona marcada.';
        return;
      }
    }
    fase = 'fin';
    guia.replaceChildren();
    capaRefuerzo.append(s('rect', { x: zona.x, y: zona.y, width: zona.ancho, height: zona.alto, class: 'pieza-refuerzo' }));
    const puntos = bien ? datos.maxRefuerzo * [1, 0.6, 0.3][fallosRefuerzo] : 0;
    ctx.registrar({ id: datos.idRefuerzo, puntos, max: datos.maxRefuerzo, intentos: fallosRefuerzo + (bien ? 1 : 0) });
    lectura.textContent = '';
    caja.remove();
    ctx.retro(bien ? 'bien' : 'mal', `Refuerzo: +${puntos} de ${datos.maxRefuerzo} puntos`, porque);
    ctx.completar();
  }

  ctx.zona.append(
    h('p', { class: 'ayuda' }, `Separación máxima: ${separacion} cm. Toca el muro o arrastra postes; el imán ayuda a llegar a la medida. En celular, desliza el muro de lado.`),
    caja, marco, lectura, h('div', { class: 'acciones' }, revisar));
  pintar();
};
