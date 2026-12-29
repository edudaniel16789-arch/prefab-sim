// Caché local y cola de envíos. Sin red, el juego sigue; al reconectar se sincroniza.
// El almacén y el envío se reciben como parámetros para poder probarlos en Node.
import { rango } from './puntuacion.js';

const PREFIJO = 'prefabsim.v1';

/** Une el progreso del servidor con los intentos aún no enviados. Nunca baja un puntaje. */
export function fusionar(servidor, pendientes) {
  const niveles = {};
  for (const f of servidor) niveles[f.level_id] = { ...f };
  for (const i of pendientes) {
    const n = niveles[i.level_id];
    const mejor = Math.max(n?.best_score ?? 0, i.score);
    niveles[i.level_id] = {
      ...n,
      level_id: i.level_id,
      best_score: mejor,
      best_rank: rango(mejor),
      breakdown: !n || i.score > n.best_score ? i.breakdown : n.breakdown,
      attempts: (n?.attempts ?? 0) + 1,
      content_version: i.content_version,
      last_played_at: i.jugado_en,
      pendiente: true,
    };
  }
  return niveles;
}

export function crearProgreso({ uid, almacen, enviar, descargar }) {
  const clave = (n) => `${PREFIJO}.${uid}.${n}`;
  const leer = (n, defecto) => {
    try { return JSON.parse(almacen.getItem(clave(n))) ?? defecto; } catch { return defecto; }
  };
  const escribir = (n, v) => {
    try { almacen.setItem(clave(n), JSON.stringify(v)); return true; } catch { return false; }
  };
  const cola = () => leer('cola', []);
  let enCurso = null;

  async function vaciarCola() {
    for (const intento of cola()) {
      const r = await enviar(intento);
      // 'reintentar' = sin red o límite de frecuencia: se conserva para después.
      if (r.estado === 'reintentar') return false;
      if (r.estado === 'ok' && r.fila) {
        escribir('servidor', [...leer('servidor', []).filter((f) => f.level_id !== r.fila.level_id), r.fila]);
      }
      if (r.estado === 'rechazado') escribir('rechazados', [...leer('rechazados', []), intento].slice(-10));
      // Se relee la cola: otra pestaña pudo agregar intentos mientras tanto.
      escribir('cola', cola().filter((i) => i.id !== intento.id));
    }
    return true;
  }

  function sincronizar() {
    enCurso ??= (async () => {
      try {
        if (!await vaciarCola()) return false; // sin red: no insistir con la descarga
        const filas = await descargar();
        if (filas) escribir('servidor', filas);
        return Boolean(filas);
      } catch {
        return false;
      } finally {
        enCurso = null;
      }
    })();
    return enCurso;
  }

  return {
    niveles: () => fusionar(leer('servidor', []), cola()),
    pendientes: () => cola().length,
    sincronizar,
    /** Queda en la cola local de inmediato; resuelve true si además llegó al servidor. */
    async guardarIntento(intento) {
      if (!cola().some((i) => i.id === intento.id)) escribir('cola', [...cola(), intento]);
      if (enCurso) await enCurso;
      await sincronizar();
      return !cola().some((i) => i.id === intento.id);
    },
    partida: {
      leer: (nivelId) => leer(`partida.${nivelId}`, null),
      guardar: (nivelId, estado) => escribir(`partida.${nivelId}`, estado),
      borrar: (nivelId) => almacen.removeItem(clave(`partida.${nivelId}`)),
    },
  };
}
