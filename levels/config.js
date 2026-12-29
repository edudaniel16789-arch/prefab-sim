// Catálogo de niveles. Para publicar un nivel nuevo: crea levels/nivelNN.js y
// agrega `version` y `cargar` a su fila. El `id` es permanente: nunca lo cambies,
// porque el progreso guardado de los alumnos se identifica con él.
import { rango } from '../js/core/puntuacion.js';

export const VERSION_JUEGO = '1.1.0';

/** Puntaje mínimo en un nivel para desbloquear el siguiente (única definición). */
export const UMBRAL_DESBLOQUEO = 300;

/** Nivel en el que se abre el Fichero de Proveedores. */
export const NIVEL_FICHERO = 5;

/** Lo que se considera abierto si aún no se ha podido consultar la liberación del docente. */
export const LIBERADOS_INICIALES = [1];

export const MUNDOS = [
  { id: 1, nombre: 'Laboratorio de Materiales y Selección' },
  { id: 2, nombre: 'Fábrica de Materiales y Sistemas de Muros' },
  { id: 3, nombre: 'Ingeniería Estructural y Entrega' },
];

export const NIVELES = [
  { id: 1, mundo: 1, titulo: '¿Prefabricar o colar en sitio?', version: '1.0.0', cargar: () => import('./nivel01.js') },
  { id: 2, mundo: 1, titulo: 'El laboratorio a ciegas', version: 'n02-1.0.0', cargar: () => import('./nivel02.js') },
  { id: 3, mundo: 1, titulo: 'La cantera y el diseño', version: 'n03-1.0.0', cargar: () => import('./nivel03.js') },
  { id: 4, mundo: 1, titulo: 'Madera y acero en la mira', version: 'n04-1.0.0', cargar: () => import('./nivel04.js') },
  { id: 5, mundo: 2, titulo: 'Control de calidad', jefe: 'Jefe Parcial 1' },
  { id: 6, mundo: 2, titulo: 'La era del polímero' },
  { id: 7, mundo: 2, titulo: 'Carrera contra el fraguado' },
  { id: 8, mundo: 2, titulo: 'Pintura y tabique' },
  { id: 9, mundo: 2, titulo: 'Muros extremos' },
  { id: 10, mundo: 2, titulo: 'Oficina de costos', jefe: 'Jefe Parcial 2' },
  { id: 11, mundo: 3, titulo: 'El arte de las losas' },
  { id: 12, mundo: 3, titulo: 'Izaje crítico' },
  { id: 13, mundo: 3, titulo: 'Estructura vertical y goteras' },
  { id: 14, mundo: 3, titulo: 'La entrega final', jefe: 'Jefe Ordinario' },
];

/**
 * Estado de un nivel: 'proximamente' | 'bloqueado' | 'disponible' | 'completado'.
 * Un alumno necesita que el docente lo haya liberado y 300 puntos en el anterior.
 * El docente abre todos los niveles construidos, para poder revisarlos.
 */
export function estadoNivel(nivel, progreso, { liberados = LIBERADOS_INICIALES, docente = false } = {}) {
  const puntos = (id) => progreso[id]?.best_score ?? 0;
  if (!nivel.cargar || (!docente && !liberados.includes(nivel.id))) return 'proximamente';
  if (puntos(nivel.id) >= UMBRAL_DESBLOQUEO) return 'completado';
  return docente || nivel.id === 1 || puntos(nivel.id - 1) >= UMBRAL_DESBLOQUEO ? 'disponible' : 'bloqueado';
}

/** Estrellas del mapa según el puntaje: Bronce 1, Plata 2, Oro 3. */
export const estrellas = (puntos) => ({ Oro: 3, Plata: 2, Bronce: 1 }[rango(puntos ?? 0)] ?? 0);

/** Puntos totales, niveles completados y rango global (promedio de los completados). */
export function resumenGlobal(progreso) {
  const filas = NIVELES.map((n) => progreso[n.id]).filter(Boolean);
  const completos = filas.filter((f) => f.best_score >= UMBRAL_DESBLOQUEO);
  const promedio = completos.reduce((s, f) => s + f.best_score, 0) / (completos.length || 1);
  return {
    puntos: filas.reduce((s, f) => s + f.best_score, 0),
    completados: completos.length,
    total: NIVELES.length,
    rango: completos.length ? rango(promedio) : 'Aprendiz',
  };
}
