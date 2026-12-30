// Fichas de proveedor en caché local. Se sincronizan al haber red y nunca bajan de estado.
const PESO = { incompleta: 1, verificada: 2 };
export const mejorEstado = (a, b) => ((PESO[a] ?? 0) >= (PESO[b] ?? 0) ? a : b);

export function crearFichero({ uid, almacen, enviar, descargar }) {
  const clave = (n) => `prefabsim.v1.${uid}.${n}`;
  const leer = (n) => { try { return JSON.parse(almacen.getItem(clave(n))) ?? {}; } catch { return {}; } };
  const escribir = (n, v) => { try { almacen.setItem(clave(n), JSON.stringify(v)); } catch { /* sin espacio */ } };
  let enCurso = null;

  /** Une lo local con lo del servidor y envía solo lo que allá falta o está atrasado. */
  function sincronizar() {
    enCurso ??= (async () => {
      try {
        const filas = await descargar();
        if (!filas) return false;
        const servidor = Object.fromEntries(filas.map((f) => [f.card_id, f.status]));
        const local = leer('fichas');
        for (const id of Object.keys(servidor)) local[id] = mejorEstado(local[id], servidor[id]);
        escribir('fichas', local);
        for (const [id, estado] of Object.entries(local)) {
          if (estado !== servidor[id] && !await enviar(id, estado)) return false;
        }
        return true;
      } catch { return false; } finally { enCurso = null; }
    })();
    return enCurso;
  }

  return {
    todas: () => leer('fichas'),
    sincronizar,
    async poner(id, estado) {
      const local = leer('fichas');
      local[id] = mejorEstado(local[id], estado);
      escribir('fichas', local);
      if (enCurso) await enCurso;
      return sincronizar();
    },
    /** Una revisión por partida terminada; se conserva aunque se cierre la página. */
    porRevisar: (id) => Boolean(leer('revisar')[id]),
    marcarRevision(id, si) { escribir('revisar', { ...leer('revisar'), [id]: si }); },
  };
}
export const contarFichas = (fichas) => ({
  verificadas: Object.values(fichas).filter((e) => e === 'verificada').length,
  incompletas: Object.values(fichas).filter((e) => e === 'incompleta').length,
});
