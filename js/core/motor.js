// Motor de fases: conduce cualquier nivel sin conocer su contenido.
// Un nivel aporta `pasos`; cada paso se monta con un contexto (ctx) y llama a ctx.completar().
import { FASES, MAX_PISTAS, eficiencia, resumir } from './puntuacion.js';
import { h, boton, num, pesos, reloj, sonar, sonidoActivo, alternarSonido, confirmar } from './ui.js';
import { icono } from './iconos.js';
import { jefe } from './jefes.js';

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16)); // navegadores antiguos
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const x = [...b].map((v) => v.toString(16).padStart(2, '0')).join('');
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}

const nuevaPartida = (nivel) => ({
  id: uuid(), version: nivel.version, paso: 0, segundos: 0,
  indicadores: { ...nivel.indicadores }, pistas: 0, errores: 0, reactivos: [],
});

/**
 * Monta el nivel y devuelve una función para desmontarlo.
 * alGuardar(intento) debe dejarlo en la cola local antes de devolver su promesa.
 */
export function jugar(nivel, { titulo: tituloNivel, contenedor, partida, fichas = [], alGuardar, alMostrarResultado, alSalir }) {
  const guardada = partida.leer(nivel.id);
  const retomable = guardada?.version === nivel.version && guardada.paso < nivel.pasos.length;
  const e = retomable ? guardada : nuevaPartida(nivel);
  const guardar = () => partida.guardar(nivel.id, e);

  // ── Tablero ──
  const etapas = h('ol', { class: 'etapas', 'aria-label': 'Fases del nivel' });
  const marcadores = h('div', { class: 'marcadores' });
  const pista = boton('', usarPista, 'pista');
  const sonido = h('button', { type: 'button', onclick: () => { alternarSonido(); pintarSonido(); } });
  const zona = h('div', { class: 'zona-paso' });
  const enunciado = h('div', { class: 'enunciado' });
  const faseActual = h('span', {});
  const acciones = h('div', {});
  const tiempoReal = h('strong', {}, reloj(e.segundos));
  // Nivel de jefe: su barra de vida baja con cada paso terminado.
  const vida = h('i', {});
  const duelo = nivel.jefe && h('div', { class: 'duelo', role: 'img' }, jefe(nivel.jefe.figura), h('div', {}, h('strong', {}, nivel.jefe.nombre), h('div', { class: 'barra-llena' }, vida)));
  const pintarVida = () => {
    if (!duelo) return;
    const resta = Math.round(100 * (1 - e.paso / nivel.pasos.length));
    vida.style.width = `${resta}%`;
    duelo.setAttribute('aria-label', `${nivel.jefe.nombre}: ${resta} % de vida`);
  };
  const pintarSonido = () => {
    sonido.setAttribute('aria-label', sonidoActivo() ? 'Silenciar' : 'Activar sonido');
    sonido.replaceChildren(icono(sonidoActivo() ? 'sonido' : 'mudo'));
  };

  contenedor.replaceChildren(
    h('div', { class: 'hud' }, icono('casco'), h('strong', { class: 'hud-titulo' }, `Contrato ${nivel.id}: ${tituloNivel}`),
      h('div', { class: 'hud-fase' }, faseActual, etapas), h('span', { class: 'hud-reloj' }, icono('reloj'), tiempoReal), sonido,
      h('button', { type: 'button', 'aria-label': 'Salir del contrato', onclick: salir }, icono('salir'))),
    duelo ?? '',
    h('div', { class: 'juego' }, marcadores, h('div', {}, enunciado, zona)),
    h('div', { class: 'barra-accion' }, pista, acciones));
  document.body.classList.add('jugando');

  const marcador = (figura, nombre, valor, alerta) => h('div', { class: `marcador${alerta ? ' alerta' : ''}` }, icono(figura),
    h('div', {}, h('span', {}, nombre), h('strong', {}, valor)));

  function pintar() {
    const actual = FASES.findIndex((f) => f.id === nivel.pasos[e.paso]?.fase);
    if (actual >= 0) {
      faseActual.textContent = `Fase ${actual + 1} de ${FASES.length}`;
      etapas.replaceChildren(...FASES.map((f, i) => h('li', {
        class: i < actual ? 'hecha' : i === actual ? 'actual' : '', title: f.nombre, 'aria-label': f.nombre, 'aria-current': i === actual ? 'step' : null,
      })));
    }
    const { presupuesto, tiempo, calidad } = e.indicadores;
    marcadores.replaceChildren(
      marcador('dinero', 'Presupuesto', pesos(presupuesto), presupuesto > nivel.costoBase * 1.05),
      marcador('dias', 'Tiempo', `${num(tiempo, 1)} días`, tiempo > nivel.plazoMaximo),
      marcador('calidad', 'Calidad', `${num(calidad)} %`, calidad < 80));
    pista.replaceChildren(icono('foco'), `Pista (${MAX_PISTAS - e.pistas})`);
    pista.disabled = e.pistas >= MAX_PISTAS || pistasPaso.length === 0;
    pintarSonido();
  }

  // Solo cuenta el tiempo con la página visible.
  const cronometro = setInterval(() => {
    if (document.hidden) return;
    e.segundos += 1;
    tiempoReal.textContent = reloj(e.segundos);
    if (e.segundos % 15 === 0) guardar();
  }, 1000);

  let pistasPaso = [];
  function usarPista() {
    if (e.pistas >= MAX_PISTAS || pistasPaso.length === 0) return;
    e.pistas += 1;
    ctx.retro('pista', 'Pista (−6 puntos de Eficiencia)', pistasPaso.shift());
    guardar();
    pintar();
  }

  async function salir() {
    const si = await confirmar('¿Salir del contrato?',
      'Tu avance en este nivel queda guardado en este dispositivo y podrás continuarlo.', 'Salir');
    if (si) alSalir();
  }

  let completado = false;
  const ctx = {
    nivel,
    zona,
    /** Fichas de proveedor del alumno: [{ id, titulo, estado }]. */
    fichas,
    /** Coloca el botón principal del paso en la barra inferior. */
    accion(b) { acciones.append(b); },
    /** Registra un reactivo calificado en la fase actual. */
    registrar({ id, puntos, max, intentos = 1 }) {
      e.reactivos.push({ id, fase: nivel.pasos[e.paso].fase, puntos: Math.round(puntos * 100) / 100, max, intentos });
    },
    error(n = 1) { e.errores += n; },
    /** Mueve los indicadores de la obra. */
    afectar({ presupuesto = 0, tiempo = 0, calidad = 0 }) {
      const i = e.indicadores;
      i.presupuesto += presupuesto;
      i.tiempo = Math.max(0, i.tiempo + tiempo);
      i.calidad = Math.min(100, Math.max(0, i.calidad + calidad));
      pintar();
    },
    /** tipo: bien | medio | mal | pista | info */
    retro(tipo, titulo, ...contenido) {
      const r = h('div', { class: `retro ${tipo}`, role: 'status' }, h('strong', {}, titulo),
        contenido.map((c) => (typeof c === 'string' ? h('p', {}, c) : c)));
      zona.append(r);
      if (tipo === 'bien' || tipo === 'medio' || tipo === 'mal') sonar(tipo);
      r.scrollIntoView({ block: 'nearest' });
      return r;
    },
    /** Cierra el paso. Se guarda ya: recargar la página no permite repetirlo. */
    completar() {
      if (completado) return;
      completado = true;
      pistasPaso = [];
      e.paso += 1;
      pintarVida();
      if (duelo) { duelo.classList.remove('golpe'); void duelo.offsetWidth; duelo.classList.add('golpe'); sonar('golpe'); }
      const ultimo = e.paso >= nivel.pasos.length;
      let siguiente;
      if (ultimo) {
        const { intento, guardado } = terminar();
        siguiente = boton('Ver resultados', () => { document.body.classList.remove('jugando'); alMostrarResultado(intento, guardado); }, 'confirmar grande');
      } else {
        guardar();
        siguiente = boton('Continuar', mostrar, 'confirmar grande');
      }
      pista.disabled = true;
      acciones.replaceChildren(siguiente);
      siguiente.focus({ preventScroll: true });
    },
  };

  function terminar() {
    clearInterval(cronometro);
    const puntosEficiencia = eficiencia({
      segundos: e.segundos, objetivoMin: nivel.objetivoMin, presupuesto: e.indicadores.presupuesto,
      costoBase: nivel.costoBase, pistas: e.pistas, errores: e.errores,
    });
    const r = resumir(e.reactivos, puntosEficiencia);
    const intento = {
      id: e.id, level_id: nivel.id, score: r.total, duration_seconds: Math.min(86400, e.segundos),
      content_version: nivel.version, jugado_en: new Date().toISOString(),
      breakdown: {
        fases: r.fases, eficiencia: puntosEficiencia, indicadores: e.indicadores,
        pistas: e.pistas, errores: e.errores, reactivos: e.reactivos,
      },
    };
    const guardado = alGuardar(intento);
    partida.borrar(nivel.id);
    return { intento, guardado };
  }

  function mostrar() {
    completado = false;
    const paso = nivel.pasos[e.paso];
    const n = FASES.findIndex((f) => f.id === paso.fase);
    const titulo = h('h1', { tabindex: '-1' }, paso.titulo);
    enunciado.replaceChildren(icono('info'), h('div', {},
      h('p', { class: 'rotulo' }, `${FASES[n].nombre} · hasta ${paso.puntos} puntos`), titulo, paso.intro ? h('p', {}, paso.intro) : ''));
    zona.replaceChildren();
    acciones.replaceChildren();
    pistasPaso = [...(paso.pistas ?? [])];
    pintar();
    paso.montar(ctx);
    window.scrollTo(0, 0);
    titulo.focus({ preventScroll: true });
  }

  guardar();
  pintarVida();
  if (duelo && e.paso === 0) sonar('jefe');
  mostrar();
  return () => {
    document.body.classList.remove('jugando');
    clearInterval(cronometro);
    if (e.paso < nivel.pasos.length) guardar();
  };
}
