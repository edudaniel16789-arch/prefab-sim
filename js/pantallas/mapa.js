import { h, boton, insignia, num, fecha } from '../core/ui.js';
import { icono, escudo, edificio, bodegon } from '../core/iconos.js';
import { vitrina } from './menu.js';
import { contarFichas } from '../core/fichero.js';
import { FICHAS } from '../../levels/fichas.js';
import { NIVELES, MUNDOS, UMBRAL_DESBLOQUEO, estrellas, resumenGlobal, rangoFinal } from '../../levels/config.js';
import { cambiarContrasena } from '../core/api.js';

const filaEstrellas = (n, clase) => h('span', { class: clase, role: 'img', 'aria-label': `${n} de 3 estrellas` },
  [1, 2, 3].map((i) => icono(i <= n ? 'estrella' : 'estrellaVacia')));

function nodo(nivel, app, progreso) {
  const estado = app.estado(nivel);
  const p = progreso[nivel.id];
  const jugable = estado === 'disponible' || estado === 'completado';
  const actualizado = jugable && p && p.content_version !== nivel.version;
  const texto = {
    proximamente: p ? `${num(p.best_score)} puntos · Próximamente` : 'Próximamente',
    bloqueado: `Logra ${UMBRAL_DESBLOQUEO} en el nivel ${nivel.id - 1}`,
    disponible: p ? `${num(p.best_score)} puntos` : 'Disponible',
    completado: `${num(p?.best_score ?? 0)} puntos`,
  }[estado];
  const contenido = [h('span', { class: 'nodo-num' }, String(nivel.id)),
    p && estrellas(p.best_score) ? filaEstrellas(estrellas(p.best_score), 'marca') : h('span', { class: 'marca' }, jugable ? '' : icono('candado')),
    h('span', {}, nivel.titulo), h('small', {}, texto),
    nivel.jefe && h('small', {}, nivel.jefe), actualizado && h('small', {}, 'Versión actualizada: puedes volver a jugarlo')];
  return h('li', {}, jugable ? h('a', { class: `nodo ${estado}`, href: `#/nivel/${nivel.id}` }, contenido) : h('div', { class: `nodo ${estado}` }, contenido));
}

export function mapa(contenedor, app) {
  const progreso = app.progreso.niveles();
  contenedor.append(
    h('div', { class: 'cabecera' }, h('a', { class: 'boton', href: '#/menu', 'aria-label': 'Volver al menú' }, icono('volver')),
      h('h1', {}, 'Mapa de Niveles'),
      h('span', { class: 'contador', 'aria-label': `${resumenGlobal(progreso).puntos} puntos` }, icono('estrella'), num(resumenGlobal(progreso).puntos))),
    ...MUNDOS.map((m) => h('section', { class: `mundo mundo-${m.id}` },
      h('div', { class: 'mundo-titulo' }, h('h2', {}, h('b', {}, String(m.id)), m.nombre), edificio(m.id)),
      h('ol', { class: 'camino' }, NIVELES.filter((n) => n.mundo === m.id).map((n) => nodo(n, app, progreso))))));
}

const textoFichas = (app) => { const c = contarFichas(app.fichero.todas()); return `Fichero de Proveedores: ${c.verificadas} verificadas y ${c.incompletas} incompletas de ${FICHAS.length}.`; };
const cursoTerminado = (progreso) => (progreso[NIVELES.length]?.best_score ?? 0) >= UMBRAL_DESBLOQUEO;

const ESTADOS = { proximamente: 'Próximamente', bloqueado: 'Bloqueado', disponible: 'Disponible', completado: 'Completado' };

export function miProgreso(contenedor, app) {
  const progreso = app.progreso.niveles();
  const g = resumenGlobal(progreso);
  const aviso = h('p', { class: 'error', role: 'status' });
  const nueva = h('input', { id: 'nueva', type: 'password', minlength: 8, maxlength: 72, required: true, autocomplete: 'new-password' });

  contenedor.append(
    h('div', { class: 'hoja' }, h('h1', {}, 'Mi progreso'),
      h('p', {}, `Usuario: ${app.perfil.username} · Rango: ${g.rango} · ${num(g.puntos)} puntos · ${g.completados} de ${g.total} completados`), vitrina(progreso),
      h('p', {}, textoFichas(app)),
      h('div', { class: 'tabla-ancha' }, h('table', {},
        h('thead', {}, h('tr', {}, ['Nivel', 'Mejor puntaje', 'Rango', 'Intentos', 'Estado', 'Última vez'].map((t) => h('th', {}, t)))),
        h('tbody', {}, NIVELES.map((n) => {
          const p = progreso[n.id];
          return h('tr', {}, h('th', {}, `${n.id}. ${n.titulo}`), h('td', {}, p ? num(p.best_score) : '—'),
            h('td', {}, p ? [insignia(p.best_rank), ' ', estrellas(p.best_score) ? filaEstrellas(estrellas(p.best_score), 'fila') : ''] : '—'),
            h('td', {}, p ? String(p.attempts) : '—'), h('td', {}, ESTADOS[app.estado(n)]),
            h('td', {}, !p ? '—' : p.pendiente ? 'Por enviar' : fecha(p.last_played_at)));
        })))),
      h('div', { class: 'acciones' }, h('a', { class: 'boton', href: '#/mapa' }, 'Ir al mapa'),
        cursoTerminado(progreso) && h('a', { class: 'boton confirmar', href: '#/curso' }, 'Ver cierre del curso'),
        h('a', { class: 'boton secundario', href: '#/menu' }, 'Volver al menú'))),
    h('form', { class: 'hoja', onsubmit: async (e) => {
      e.preventDefault();
      aviso.textContent = '';
      try {
        await cambiarContrasena(nueva.value);
        nueva.value = '';
        aviso.textContent = 'Contraseña actualizada.';
      } catch (x) { aviso.textContent = x.message; }
    } }, h('h2', { style: 'margin-top:0' }, 'Cambiar contraseña'),
    h('div', { class: 'campo angosta', style: 'margin-inline:0' }, h('label', { for: 'nueva' }, 'Contraseña nueva', h('small', {}, 'Mínimo 8 caracteres.')), nueva),
    aviso, boton('Guardar contraseña', null, 'secundario', { type: 'submit' })));
}

/** Pantalla de cierre al aprobar el último nivel construido de un mundo. */
export function cierreMundo(contenedor, app, parametro) {
  const mundo = MUNDOS.find((m) => m.id === Number(parametro));
  const niveles = NIVELES.filter((n) => n.mundo === mundo?.id);
  const progreso = app.progreso.niveles();
  const puntos = (n) => progreso[n.id]?.best_score ?? 0;
  if (!niveles.length || puntos(niveles.at(-1)) < UMBRAL_DESBLOQUEO) {
    contenedor.append(h('div', { class: 'hoja angosta' }, h('h1', {}, 'Este mundo aún no está completo'), h('a', { class: 'boton', href: '#/mapa' }, 'Ir al mapa')));
    return;
  }
  const proximo = NIVELES.find((n) => n.id === niveles.at(-1).id + 1);
  contenedor.append(h('div', { class: 'hoja cierre-mundo' }, bodegon('celebra'),
    h('h1', {}, `¡Mundo ${mundo.id} completado!`), h('p', { class: 'situacion', style: 'margin-inline:auto' }, mundo.nombre),
    h('div', { class: 'rangos-mundo' }, niveles.map((n) => h('div', {}, escudo(progreso[n.id]?.best_rank), h('strong', {}, `Nivel ${n.id}`),
      h('span', {}, progreso[n.id]?.best_rank ?? 'Sin jugar'), h('span', {}, `${num(puntos(n))} puntos`)))),
    h('p', { class: 'frase' }, `${num(niveles.reduce((s, n) => s + puntos(n), 0))} puntos acumulados de ${num(niveles.length * 1000)}`),
    proximo && h('p', {}, `Sigue el nivel ${proximo.id}: ${proximo.titulo}${proximo.jefe ? ` (${proximo.jefe})` : ''}. ${app.estado(proximo) === 'proximamente' ? 'Tu docente lo abrirá después de la clase.' : 'Ya está disponible.'}`),
    h('div', { class: 'acciones', style: 'justify-content:center' }, h('a', { class: 'boton marino', href: '#/mapa' }, icono('mapa'), 'Volver al Mapa'),
      h('a', { class: 'boton secundario', href: '#/menu' }, 'Ir al menú'))));
}

/** Cierre del curso: se abre con Bronce o mejor en el nivel 14. */
export function cierreCurso(contenedor, app) {
  const progreso = app.progreso.niveles();
  if (!cursoTerminado(progreso)) {
    contenedor.append(h('div', { class: 'hoja angosta' }, h('h1', {}, 'Aún falta la entrega final'),
      h('p', {}, `Esta pantalla se abre con ${UMBRAL_DESBLOQUEO} puntos en el nivel ${NIVELES.length}.`), h('a', { class: 'boton', href: '#/mapa' }, 'Ir al mapa')));
    return;
  }
  const f = rangoFinal(progreso);
  contenedor.append(h('div', { class: 'hoja cierre-mundo' }, bodegon('celebra'), h('h1', {}, '¡Curso completado!'),
    h('div', { class: 'rango-final' }, escudo(f.rango === 'Residente Jefe' ? 'Oro' : f.rango), h('div', {}, h('span', {}, 'Rango final'), h('strong', {}, f.rango),
      h('span', {}, `${num(resumenGlobal(progreso).puntos)} de ${num(NIVELES.length * 1000)} puntos · promedio ${num(f.promedio)}`))),
    f.rango !== 'Residente Jefe' && h('p', {}, 'Residente Jefe se obtiene con los 14 niveles aprobados y un promedio de 850 o más.'),
    vitrina(progreso), h('p', {}, textoFichas(app)),
    h('div', { class: 'rangos-mundo curso' }, NIVELES.map((n) => h('div', {}, escudo(progreso[n.id]?.best_rank), h('strong', {}, `Nivel ${n.id}`),
      h('span', {}, progreso[n.id]?.best_rank ?? 'Sin jugar'), h('span', {}, `${num(progreso[n.id]?.best_score ?? 0)} puntos`)))),
    h('p', { class: 'frase' }, 'Este juego es práctica y repaso; no sustituye la evaluación del curso.'),
    h('div', { class: 'acciones', style: 'justify-content:center' }, h('a', { class: 'boton marino', href: '#/mapa' }, icono('mapa'), 'Volver al Mapa'),
      h('a', { class: 'boton secundario', href: '#/fichero' }, 'Ver el Fichero'), h('a', { class: 'boton secundario', href: '#/menu' }, 'Ir al menú'))));
}
