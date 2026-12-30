// Arranque, sesión y navegación (#/ruta). Las pantallas viven en js/pantallas/.
import * as api from './core/api.js';
import { crearProgreso } from './core/progreso.js';
import { crearFichero } from './core/fichero.js';
import { h, boton, confirmar } from './core/ui.js';
import { icono, instalarDegradados } from './core/iconos.js';
import { VERSION_JUEGO, LIBERADOS_INICIALES, estadoNivel } from '../levels/config.js';
import { acceso } from './pantallas/acceso.js';
import { menu, ayuda } from './pantallas/menu.js';
import { mapa, miProgreso, cierreMundo, cierreCurso } from './pantallas/mapa.js';
import { fichero } from './pantallas/fichero.js';
import { nivel } from './pantallas/nivel.js';
import { docente } from './pantallas/docente.js';

const RUTAS = { menu, mapa, nivel, progreso: miProgreso, ayuda, fichero, docente, mundo: cierreMundo, curso: cierreCurso };
const CLAVE_LIBERADOS = 'prefabsim.v1.liberados';
const contenedor = document.getElementById('app');
const barra = document.getElementById('barra');

function liberadosGuardados() {
  try { return JSON.parse(localStorage.getItem(CLAVE_LIBERADOS)) ?? LIBERADOS_INICIALES; } catch { return LIBERADOS_INICIALES; }
}

const app = {
  perfil: null,
  progreso: null,
  fichero: null,
  liberados: liberadosGuardados(),
  estado: (n) => estadoNivel(n, app.progreso.niveles(), { liberados: app.liberados, docente: app.perfil.role === 'docente' }),
  async iniciar(perfil) {
    app.perfil = perfil;
    app.progreso = crearProgreso({
      uid: perfil.id, almacen: localStorage, enviar: api.enviarIntento, descargar: () => api.descargarProgreso(perfil.id),
    });
    app.fichero = crearFichero({
      uid: perfil.id, almacen: localStorage, enviar: (id, estado) => api.enviarFicha(perfil.id, id, estado), descargar: () => api.descargarFichas(perfil.id),
    });
    navegar();
    await Promise.all([sincronizar(), consultarLiberacion()]);
    // La pantalla pudo pintarse con el caché: se actualiza con lo que llegó del servidor.
    repintar(['menu', 'mapa', 'progreso', 'nivel', 'mundo', 'curso', 'fichero']);
    avisarVersion();
  },
  async salir() {
    const n = app.progreso.pendientes();
    const texto = n
      ? `Tienes ${n} ${n === 1 ? 'resultado' : 'resultados'} sin enviar. Se conservan en este equipo y se enviarán cuando vuelvas a entrar aquí con conexión.`
      : 'Tu avance ya está guardado en la nube.';
    if (!await confirmar('¿Cerrar sesión?', texto, 'Cerrar sesión')) return;
    await api.salir();
    app.perfil = null;
    app.progreso = null;
    app.fichero = null;
    location.hash = '#/menu';
    navegar();
  },
  pintarBarra,
};

function ruta() {
  const [nombre, parametro] = location.hash.replace(/^#\//, '').split('/');
  return { nombre: RUTAS[nombre] ? nombre : 'menu', parametro };
}

let desmontar = null;
let ultimaConsulta = 0;
function navegar() {
  desmontar?.();
  desmontar = null;
  pintarBarra();
  contenedor.replaceChildren();
  window.scrollTo(0, 0);
  if (!app.perfil) { acceso(contenedor, app); return; }
  const { nombre, parametro } = ruta();
  desmontar = RUTAS[nombre](contenedor, app, parametro) ?? null;
  // Si el docente abre un nivel durante la clase, basta con volver al menú o al mapa.
  if (['menu', 'mapa'].includes(nombre) && ultimaConsulta && Date.now() - ultimaConsulta > 15000) {
    consultarLiberacion().then((cambio) => { if (cambio) repintar(['menu', 'mapa']); });
  }
}

/** Vuelve a pintar la pantalla actual si es una de estas y no hay una partida ni un resultado a la vista. */
function repintar(pantallas) {
  if (app.perfil && pantallas.includes(ruta().nombre) && !document.body.classList.contains('jugando') && !contenedor.querySelector('.final')) navegar();
}

async function consultarLiberacion() {
  ultimaConsulta = Date.now();
  try {
    const filas = await api.liberaciones();
    if (!filas) return false;
    const nuevos = filas.filter((f) => f.released).map((f) => f.level_id).sort((a, b) => a - b);
    const cambio = String(nuevos) !== String(app.liberados);
    app.liberados = nuevos;
    localStorage.setItem(CLAVE_LIBERADOS, JSON.stringify(nuevos));
    return cambio;
  } catch { return false; } // sin red: se usa lo último que se supo
}

function pintarBarra() {
  const n = app.progreso?.pendientes() ?? 0;
  const texto = !app.perfil ? '' : n ? `${n} ${n === 1 ? 'resultado' : 'resultados'} por enviar`
    : navigator.onLine ? app.perfil.display_name : `${app.perfil.display_name} · sin conexión`;
  barra.replaceChildren(h('div', { class: 'contenido' },
    h('a', { class: 'marca', href: '#/menu' }, icono('casco'), 'PREFAB', h('b', {}, '-SIM')),
    h('span', { class: `estado-red${n ? ' pendiente' : ''}` }, texto),
    app.perfil && ruta().nombre === 'menu' ? boton([icono('salir'), 'Cerrar sesión'], app.salir, 'marino chico') : ''));
}

async function sincronizar() {
  await Promise.all([app.progreso?.sincronizar(), app.fichero?.sincronizar()]);
  pintarBarra();
}

async function avisarVersion() {
  try {
    const minima = await api.versionMinima();
    const v = (t) => t.split('.').map(Number);
    const [a, b] = [v(VERSION_JUEGO), v(minima ?? '0.0.0')];
    const i = a.findIndex((x, k) => x !== b[k]);
    if (i >= 0 && a[i] < b[i]) {
      contenedor.before(h('div', { class: 'banner', role: 'alert' }, 'Hay una versión nueva del juego.',
        boton('Recargar', () => location.reload(), 'secundario')));
    }
  } catch { /* sin red: se revisa la próxima vez */ }
}

instalarDegradados();
window.addEventListener('hashchange', navegar);
window.addEventListener('online', sincronizar);
window.addEventListener('offline', pintarBarra);
setInterval(() => { if (app.progreso?.pendientes()) sincronizar(); }, 60000);

if (!api.configurado) {
  contenedor.replaceChildren(h('div', { class: 'hoja angosta' }, h('h1', {}, 'Falta conectar el juego'),
    h('p', {}, 'Este sitio todavía no tiene configuradas las claves públicas de Supabase. Consulta README.md, sección «Publicar».')));
} else {
  const perfil = await api.recuperarSesion();
  if (perfil) app.iniciar(perfil); else navegar();
}
