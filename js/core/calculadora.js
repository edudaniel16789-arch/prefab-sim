// Calculadora de cuatro operaciones con jerarquía (sin eval).
import { h } from './ui.js';

/** Evalúa "3*(4+2)/1.5". Devuelve null si la expresión no es válida. */
export function evaluar(texto) {
  const fichas = texto.match(/\d+\.?\d*|\.\d+|[-+*/()]/g) ?? [];
  if (fichas.join('') !== texto || !fichas.length) return null;
  let i = 0;
  const factor = () => {
    const f = fichas[i++];
    if (f === '-') return -factor();
    if (f === '(') { const v = suma(); if (fichas[i++] !== ')') throw new Error(); return v; }
    if (f === undefined || !/\d/.test(f)) throw new Error();
    return Number(f);
  };
  const producto = () => {
    let v = factor();
    while (fichas[i] === '*' || fichas[i] === '/') v = fichas[i++] === '*' ? v * factor() : v / factor();
    return v;
  };
  const suma = () => {
    let v = producto();
    while (fichas[i] === '+' || fichas[i] === '-') v = fichas[i++] === '+' ? v + producto() : v - producto();
    return v;
  };
  try {
    const v = suma();
    return i === fichas.length && Number.isFinite(v) ? v : null;
  } catch { return null; }
}

export function calculadora() {
  let texto = '';
  const pantalla = h('output', { 'aria-live': 'polite' }, '0');
  const ver = (t) => { pantalla.textContent = (t || '0').replace(/\*/g, '×').replace(/\//g, '÷'); };
  const tecla = (t) => {
    if (t === 'C') texto = '';
    else if (t === '⌫') texto = texto.slice(0, -1);
    else if (t === '=') {
      const v = evaluar(texto);
      if (v === null) { ver('Revisa la operación'); return; }
      texto = String(Number(v.toPrecision(10)));
      if (/e/.test(texto)) texto = '';
    } else texto += { '×': '*', '÷': '/' }[t] ?? t;
    ver(texto);
  };
  const nombres = { '⌫': 'Borrar', C: 'Limpiar', '×': 'Por', '÷': 'Entre', '=': 'Igual' };
  return h('div', { class: 'calculadora', role: 'group', 'aria-label': 'Calculadora' }, pantalla,
    h('div', {}, ['C', '(', ')', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', '.', '=', '+']
      .map((t) => h('button', { type: 'button', class: t === '=' ? 'igual' : '', 'aria-label': nombres[t] ?? null, onclick: () => tecla(t) }, t))));
}
