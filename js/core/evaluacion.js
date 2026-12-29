// Evaluadores puros usados por las mecánicas (se prueban en Node).

/**
 * Lee un número escrito por el alumno: "7200", "7,200", "13.4", "$ 1,350".
 * Devuelve null si no es un número o si la coma es ambigua ("13,4").
 */
export function leerNumero(texto) {
  const t = String(texto).trim().replace(/^\$/, '').replace(/\s+/g, '');
  if (!/\d/.test(t) || !/^-?(\d{1,3}(,\d{3})+|\d*)(\.\d+)?$/.test(t)) return null;
  return Number(t.replace(/,/g, ''));
}

export const dentroDeTolerancia = (valor, esperado, tolerancia = 0.02) =>
  Math.abs(valor - esperado) <= Math.abs(esperado) * tolerancia + 1e-9;

/** Posiciones de la subsecuencia creciente más larga: los pasos bien ordenados entre sí. */
export function pasosEnOrden(orden) {
  const mejor = orden.map((_, i) => [i]);
  for (let i = 0; i < orden.length; i++) {
    for (let j = 0; j < i; j++) {
      if (orden[j] < orden[i] && mejor[j].length + 1 > mejor[i].length) mejor[i] = [...mejor[j], i];
    }
  }
  return mejor.reduce((a, b) => (b.length > a.length ? b : a), []);
}

/** 0 con el orden invertido, 1 con el orden perfecto. */
export const fraccionOrden = (orden) =>
  (orden.length < 2 ? 1 : (pasosEnOrden(orden).length - 1) / (orden.length - 1));

export const postesNecesarios = (largoCm, separacionCm) => Math.ceil(largoCm / separacionCm) + 1;

/**
 * Evalúa la colocación de postes (posiciones en cm desde el extremo izquierdo).
 * Fracción = parte del muro bien soportada, menos penalización por duplicados y sobrantes.
 */
export function evaluarPostes(posiciones, { largo, separacion, duplicado = 5, tolerancia = 1 }) {
  const p = [...posiciones].sort((a, b) => a - b);
  const claros = [];
  let soportado = 0;
  for (let i = 1; i < p.length; i++) {
    const claro = p[i] - p[i - 1];
    claros.push({ desde: p[i - 1], hasta: p[i], claro });
    if (claro <= separacion + tolerancia) soportado += claro;
  }
  // Un extremo sin poste es un tramo sin soporte: no suma a la parte soportada.
  const sinExtremos = p.length === 0 || p[0] > tolerancia || largo - p[p.length - 1] > tolerancia;
  const excedidos = claros.filter((c) => c.claro > separacion + tolerancia).length;
  const duplicados = claros.filter((c) => c.claro < duplicado).length;
  const sobrantes = Math.max(0, p.length - duplicados - postesNecesarios(largo, separacion));
  const fraccion = Math.min(1, Math.max(0, soportado / largo - 0.08 * duplicados - 0.04 * sobrantes));
  return { fraccion, claros, excedidos, duplicados, sobrantes, sinExtremos };
}

/** Imán: acerca x a los extremos o a la separación correcta respecto a otro poste. */
export function iman(x, posiciones, { largo, separacion, radio = 12 }) {
  const metas = [0, largo, ...posiciones.flatMap((p) => [p - separacion, p + separacion])]
    .filter((m) => m >= 0 && m <= largo && Math.abs(m - x) <= radio)
    .sort((a, b) => Math.abs(a - x) - Math.abs(b - x));
  return Math.round(Math.min(largo, Math.max(0, metas[0] ?? x)));
}

/**
 * Multiplica una cadena de factores unitarios y cancela unidades iguales arriba y abajo.
 * tachadas usa claves 'n0','d0' para el dato inicial y 'n1','d1'… para cada fracción.
 */
export function resolverCadena(inicio, fracciones) {
  const arriba = [{ u: inicio.num, k: 'n0' }];
  const abajo = inicio.den ? [{ u: inicio.den, k: 'd0' }] : [];
  let valor = inicio.valor;
  fracciones.forEach((f, i) => {
    valor *= f.num[0] / f.den[0];
    arriba.push({ u: f.num[1], k: `n${i + 1}` });
    abajo.push({ u: f.den[1], k: `d${i + 1}` });
  });
  const tachadas = new Set();
  for (const a of arriba) {
    const b = abajo.find((x) => x.u === a.u && !tachadas.has(x.k));
    if (b) { tachadas.add(a.k); tachadas.add(b.k); }
  }
  const libres = (lista) => lista.filter((x) => !tachadas.has(x.k)).map((x) => x.u);
  return { valor, num: libres(arriba), den: libres(abajo), tachadas };
}

export function evaluarCadena(inicio, fracciones, objetivo) {
  const r = resolverCadena(inicio, fracciones);
  const unidades = r.num.join() === objetivo.num && r.den.join() === (objetivo.den ?? '');
  return { unidades, bien: unidades && dentroDeTolerancia(r.valor, objetivo.valor) };
}

/** Sabine: T = 0.161·V / Σ(α·S), en segundos. */
export function reverberacion({ volumen, superficies }, alfas) {
  const absorcion = Object.entries(superficies).reduce((t, [k, area]) => t + area * alfas[k], 0);
  return (0.161 * volumen) / absorcion;
}

export const cargaIzaje = (piezas, { masa, aparejos }) => piezas * masa + aparejos;

/**
 * plan = piezas por maniobra. Sobrecarga: 0. Alguna maniobra arriba del límite de planeación: mitad.
 * El menor número de maniobras con margen: completo. Más maniobras de las necesarias: 80 %.
 */
export function evaluarIzaje(plan, d) {
  const uso = plan.map((n) => cargaIzaje(n, d) / d.capacidad);
  if (uso.some((u) => u > 1)) return { tipo: 'sobrecarga', fraccion: 0 };
  if (uso.some((u) => u > d.limite)) return { tipo: 'critico', fraccion: 0.5 };
  const porManiobra = Math.floor((d.capacidad * d.limite - d.aparejos) / d.masa);
  return plan.length <= Math.ceil(d.piezas / porManiobra) ? { tipo: 'completo', fraccion: 1 } : { tipo: 'fraccionado', fraccion: 0.8 };
}
