// Reglas de puntuación (funciones puras; se prueban en Node).
export const FASES = [
  { id: 'seleccion', nombre: 'Selección técnica', max: 200 },
  { id: 'calculo', nombre: 'Cálculo', max: 250 },
  { id: 'ejecucion', nombre: 'Ejecución', max: 250 },
  { id: 'decisiones', nombre: 'Decisiones', max: 200 },
  { id: 'eficiencia', nombre: 'Eficiencia', max: 100 },
];

export const MAX_PISTAS = 3;

export const limitar = (n, min, max) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));

/** Debe coincidir con privado.rango() en la base de datos. */
export function rango(puntos) {
  if (puntos >= 850) return 'Oro';
  if (puntos >= 600) return 'Plata';
  if (puntos >= 300) return 'Bronce';
  return 'Contrato no aprobado';
}

/** Factor según el número de intento: 1.º 100 %, 2.º 60 %, 3.º 30 %. */
export const factorIntento = (intento) => [1, 0.6, 0.3][intento - 1] ?? 0;

/**
 * Fase 5. Tiempo: 40 pts hasta el objetivo y baja en línea recta a 0 en el doble.
 * Presupuesto: 30 pts hasta 5 % sobre el costo base y baja a 0 en +25 %.
 * Pistas y errores: 30 pts, menos 6 por pista y 2 por error.
 */
export function eficiencia({ segundos, objetivoMin, presupuesto, costoBase, pistas, errores }) {
  const t = segundos / 60 / objetivoMin;
  const p = presupuesto / costoBase;
  return {
    tiempo: 40 * limitar(2 - t, 0, 1),
    presupuesto: 30 * limitar((1.25 - p) / 0.2, 0, 1),
    precision: limitar(30 - 6 * pistas - 2 * errores, 0, 30),
  };
}

/** Suma por fase con tope de cada fase y total entero entre 0 y 1,000. */
export function resumir(reactivos, puntosEficiencia) {
  const fases = {};
  for (const f of FASES) {
    const suma = f.id === 'eficiencia'
      ? puntosEficiencia.tiempo + puntosEficiencia.presupuesto + puntosEficiencia.precision
      : reactivos.filter((r) => r.fase === f.id).reduce((s, r) => s + limitar(r.puntos, 0, r.max), 0);
    fases[f.id] = { puntos: Math.round(limitar(suma, 0, f.max)), max: f.max };
  }
  const total = limitar(Object.values(fases).reduce((s, f) => s + f.puntos, 0), 0, 1000);
  return { fases, total, rango: rango(total) };
}
