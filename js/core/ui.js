// Utilidades de interfaz. Todo texto entra como nodo de texto: nunca como HTML.
const SVG = 'http://www.w3.org/2000/svg';

function crear(nodo, atributos, hijos) {
  for (const [k, v] of Object.entries(atributos ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) nodo.addEventListener(k.slice(2), v);
    else if (k === 'value') nodo.value = v;
    else nodo.setAttribute(k, v === true ? '' : v);
  }
  nodo.append(...hijos.flat(Infinity).filter((x) => x != null && x !== false));
  return nodo;
}
export const h = (etiqueta, atributos, ...hijos) => crear(document.createElement(etiqueta), atributos, hijos);
export const s = (etiqueta, atributos, ...hijos) => crear(document.createElementNS(SVG, etiqueta), atributos, hijos);

/** SVG a partir de marcado CONSTANTE del proyecto. Nunca pasar aquí texto de usuarios. */
export function dibujo(viewBox, marcado, { clase = '', etiqueta = null } = {}) {
  const doc = new DOMParser().parseFromString(`<svg xmlns="${SVG}" viewBox="${viewBox}">${marcado}</svg>`, 'image/svg+xml');
  const nodo = document.importNode(doc.documentElement, true);
  nodo.setAttribute('class', clase);
  if (etiqueta) { nodo.setAttribute('role', 'img'); nodo.setAttribute('aria-label', etiqueta); } else nodo.setAttribute('aria-hidden', 'true');
  return nodo;
}

/** Etiqueta visible para los valores didácticos, que no son normas ni datos de mercado. */
export const supuesto = () => h('span', { class: 'supuesto' }, 'Dato supuesto');
/** Un dato del enunciado: texto simple, o { t, supuesto: true }. */
export const dato = (d) => (typeof d === 'string' ? d : [d.t, ' ', d.supuesto && supuesto()]);

export const boton = (texto, onclick, clase = '', extra = {}) =>
  h('button', { type: 'button', class: `boton ${clase}`, onclick, ...extra }, texto);

export const num = (n, dec = 0) => Number(n).toLocaleString('es-MX', { maximumFractionDigits: dec });
export const pesos = (n) => `$${num(n)}`;
export const fecha = (iso) => (iso
  ? new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
export const reloj = (seg) => `${Math.floor(seg / 60)}:${String(Math.floor(seg % 60)).padStart(2, '0')}`;

export function barajar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const claseRango = (r) => ({ Oro: 'oro', Plata: 'plata', Bronce: 'bronce' }[r] ?? 'reprobado');
export const insignia = (r) => h('span', { class: `insignia ${claseRango(r)}` }, r);

/** Ventana de diálogo nativa; devuelve el elemento para poder cerrarlo. */
export function dialogo(titulo, contenido, acciones) {
  const d = h('dialog', { 'aria-label': titulo }, h('h2', {}, titulo), contenido, h('div', { class: 'acciones' }, acciones));
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}

export function confirmar(titulo, texto, siTexto) {
  return new Promise((listo) => {
    let r = false;
    const d = dialogo(titulo, h('p', {}, texto), [
      boton('Cancelar', () => d.close(), 'secundario'),
      boton(siTexto, () => { r = true; d.close(); }),
    ]);
    d.addEventListener('close', () => listo(r));
  });
}

/**
 * Arrastrar y soltar con mouse o dedo. En pantallas táctiles solo arrastra desde
 * el asa, para que el resto de la tarjeta siga permitiendo desplazar la página.
 */
export function arrastrable(el, { asa, zonas, alSoltar, activo = () => true }) {
  el.addEventListener('pointerdown', (e) => {
    if (!activo() || e.button !== 0 || (e.pointerType !== 'mouse' && !asa?.contains(e.target))) return;
    const x0 = e.clientX;
    const y0 = e.clientY;
    let copia = null;
    let destino = null;
    const mover = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!copia) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
        const r = el.getBoundingClientRect();
        copia = el.cloneNode(true);
        copia.classList.add('fantasma');
        copia.style.cssText = `width:${r.width}px;left:${r.left - x0}px;top:${r.top - y0}px`;
        document.body.append(copia);
        el.classList.add('arrastrando');
      }
      copia.style.transform = `translate(${ev.clientX}px,${ev.clientY}px)`;
      const bajo = document.elementFromPoint(ev.clientX, ev.clientY);
      const nuevo = zonas().find((z) => z.contains(bajo)) ?? null;
      if (nuevo !== destino) {
        destino?.classList.remove('sobre');
        nuevo?.classList.add('sobre');
        destino = nuevo;
      }
    };
    const fin = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', fin);
      window.removeEventListener('pointercancel', fin);
      destino?.classList.remove('sobre');
      el.classList.remove('arrastrando');
      if (!copia) return;
      copia.remove();
      // El clic que sigue a un arrastre no debe contar como selección.
      const tragar = (c) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', tragar, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', tragar, true), 50);
      if (ev.type === 'pointerup' && destino) alSoltar(destino, ev);
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', fin);
    window.addEventListener('pointercancel', fin);
  });
}

// ── Sonido (Web Audio, sin archivos) ──
const CLAVE_SONIDO = 'prefabsim.v1.sonido';
let audio = null;
export const sonidoActivo = () => localStorage.getItem(CLAVE_SONIDO) !== 'no';
export const alternarSonido = () => localStorage.setItem(CLAVE_SONIDO, sonidoActivo() ? 'no' : 'si');
export function sonar(tipo) {
  if (!sonidoActivo()) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const notas = { bien: [523, 784], medio: [440, 494], mal: [220, 165], jefe: [165, 196, 165, 131], golpe: [392, 523, 659] }[tipo] ?? [330];
    notas.forEach((f, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      const t = audio.currentTime + i * 0.11;
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.2);
    });
  } catch { /* sin audio disponible */ }
}
