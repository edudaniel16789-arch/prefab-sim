// Arranque, sesión y navegación (#/ruta). Las pantallas viven en js/pantallas/.
import * as api from './core/api.js';
import { crearProgreso } from './core/progreso.js';
import { h, boton } from './core/ui.js';
import { VERSION_JUEGO } from '../levels/config.js';
import { acceso } from './pantallas/acceso.js';
import { menu, ayuda, fichero } from './pantallas/menu.js';
import { mapa, miProgreso } from './pantallas/mapa.js';
import { nivel } from './pantallas/nivel.js';
import { docente } from './pantallas/docente.js';

const RUTAS = { menu, mapa, nivel, progreso: miProgreso, ayuda, fichero, docente };
const contenedor = document.getElementById('app');
const barra = document.getElementById('barra');

const app = {
  perfil: null,
  progreso: null,
  async iniciar(perfil) {
    app.perfil = perfil;
    app.progreso = crearProgreso({
      uid: perfil.id, almacen: localStorage, enviar: api.enviarIntento, descargar: () => api.descargarProgreso(perfil.id),
    });
    navegar();
    await sincronizar();
    // El mapa pudo pintarse con el caché: se actualiza con lo que llegó del servidor.
    if (['mapa', 'progreso'].includes(ruta().nombre)) navegar();
    avisarVersion();
  },
  async salir() {
    await api.salir();
    app.perfil = null;
    app.progreso = null;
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
function navegar() {
  desmontar?.();
  desmontar = null;
  pintarBarra();
  contenedor.replaceChildren();
  window.scrollTo(0, 0);
  if (!app.perfil) { acceso(contenedor, app); return; }
  const { nombre, parametro } = ruta();
  desmontar = RUTAS[nombre](contenedor, app, parametro) ?? null;
}

function pintarBarra() {
  const n = app.progreso?.pendientes() ?? 0;
  const texto = !app.perfil ? '' : n ? `${n} ${n === 1 ? 'resultado' : 'resultados'} por enviar`
    : navigator.onLine ? app.perfil.display_name : `${app.perfil.display_name} · sin conexión`;
  barra.replaceChildren(h('div', { class: 'contenido' },
    h('a', { class: 'marca', href: '#/menu' }, 'PREFAB-SIM'),
    h('span', { class: `estado-red${n ? ' pendiente' : ''}` }, texto)));
}

async function sincronizar() {
  await app.progreso?.sincronizar();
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
