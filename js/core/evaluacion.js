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
