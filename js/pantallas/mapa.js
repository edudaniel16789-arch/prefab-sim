import { h, boton, insignia, num, fecha } from '../core/ui.js';
import { NIVELES, MUNDOS, UMBRAL_DESBLOQUEO, estadoNivel } from '../../levels/config.js';
import { cambiarContrasena } from '../core/api.js';

function ficha(nivel, progreso) {
  const estado = estadoNivel(nivel, progreso);
  const p = progreso[nivel.id];
  const jugable = Boolean(nivel.cargar) && estado !== 'bloqueado';
  const actualizado = p && nivel.version && p.content_version !== nivel.version;
  const contenido = [
    h('span', { class: 'numero' }, String(nivel.id)),
    h('strong', {}, nivel.titulo),
    nivel.jefe && h('small', {}, nivel.jefe),
    h('span', {},
      p ? [insignia(p.best_rank), ` ${num(p.best_score)} puntos`]
        : { proximamente: 'Próximamente', bloqueado: `Bloqueado: logra ${UMBRAL_DESBLOQUEO} puntos en el nivel ${nivel.id - 1}`, disponible: 'Disponible' }[estado]),
    actualizado && h('small', {}, 'Versión actualizada: puedes volver a jugarlo'),
  ];
  return h('li', {}, jugable
    ? h('a', { class: 'nivel abierto', href: `#/nivel/${nivel.id}` }, contenido)
    : h('div', { class: 'nivel cerrado' }, contenido));
}

export function mapa(contenedor, app) {
  const progreso = app.progreso.niveles();
  contenedor.append(h('h1', {}, 'Mapa de contratos'),
    ...MUNDOS.map((m) => h('section', {}, h('h2', {}, `Mundo ${m.id}: ${m.nombre}`),
      h('ul', { class: 'niveles' }, NIVELES.filter((n) => n.mundo === m.id).map((n) => ficha(n, progreso))))),
    h('a', { class: 'boton secundario', href: '#/menu' }, 'Volver al menú'));
}

export function miProgreso(contenedor, app) {
  const progreso = app.progreso.niveles();
  const jugados = NIVELES.filter((n) => progreso[n.id]);
  const total = jugados.reduce((s, n) => s + progreso[n.id].best_score, 0);
  const aviso = h('p', { class: 'error', role: 'status' });
  const nueva = h('input', { id: 'nueva', type: 'password', minlength: 8, maxlength: 72, required: true, autocomplete: 'new-password' });

  contenedor.append(
    h('div', { class: 'hoja' }, h('h1', {}, 'Mi progreso'),
      h('p', {}, `Usuario: ${app.perfil.username} · Total: ${num(total)} puntos`),
      jugados.length === 0 ? h('p', {}, 'Aún no terminas ningún contrato. Empieza por el Nivel 1.')
        : h('div', { class: 'tabla-ancha' }, h('table', {},
          h('thead', {}, h('tr', {}, ['Nivel', 'Mejor puntaje', 'Rango', 'Intentos', 'Última vez'].map((t) => h('th', {}, t)))),
          h('tbody', {}, jugados.map((n) => {
            const p = progreso[n.id];
            return h('tr', {}, h('th', {}, `${n.id}. ${n.titulo}`), h('td', {}, num(p.best_score)), h('td', {}, insignia(p.best_rank)),
              h('td', {}, String(p.attempts)), h('td', {}, p.pendiente ? 'Por enviar' : fecha(p.last_played_at)));
          })))),
      h('div', { class: 'acciones' }, h('a', { class: 'boton', href: '#/mapa' }, 'Ir al mapa'),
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
