// Catálogo de niveles. Para publicar un nivel nuevo: crea levels/nivelNN.js y
// agrega `version` y `cargar` a su fila. El `id` es permanente: nunca lo cambies,
// porque el progreso guardado de los alumnos se identifica con él.

export const VERSION_JUEGO = '1.0.0';

/** Puntaje mínimo en un nivel para desbloquear el siguiente (única definición). */
export const UMBRAL_DESBLOQUEO = 300;

/** Nivel en el que se abre el Fichero de Proveedores. */
export const NIVEL_FICHERO = 5;

export const MUNDOS = [
  { id: 1, nombre: 'Laboratorio de Materiales y Selección' },
  { id: 2, nombre: 'Fábrica de Materiales y Sistemas de Muros' },
  { id: 3, nombre: 'Ingeniería Estructural y Entrega' },
];

export const NIVELES = [
  { id: 1, mundo: 1, titulo: '¿Prefabricar o colar en sitio?', version: '1.0.0', cargar: () => import('./nivel01.js') },
  { id: 2, mundo: 1, titulo: 'El laboratorio a ciegas' },
  { id: 3, mundo: 1, titulo: 'La cantera y el diseño' },
  { id: 4, mundo: 1, titulo: 'Madera y acero en la mira' },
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

/** Estado de un nivel: 'proximamente' | 'bloqueado' | 'disponible' | 'completado'. */
export function estadoNivel(nivel, progreso) {
  const puntos = (id) => progreso[id]?.best_score ?? 0;
  if (puntos(nivel.id) >= UMBRAL_DESBLOQUEO) return 'completado';
  if (!nivel.cargar) return 'proximamente';
  return nivel.id === 1 || puntos(nivel.id - 1) >= UMBRAL_DESBLOQUEO ? 'disponible' : 'bloqueado';
}
