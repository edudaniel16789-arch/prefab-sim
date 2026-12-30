import { h, boton, dialogo, insignia, num, fecha } from '../core/ui.js';
import { aCSV } from '../core/csv.js';
import * as api from '../core/api.js';
import { NIVELES, UMBRAL_DESBLOQUEO, insignias } from '../../levels/config.js';

const completados = (a) => a.progreso.filter((p) => p.best_score >= UMBRAL_DESBLOQUEO).length;
const intentos = (a) => a.progreso.reduce((s, p) => s + p.attempts, 0);

export function docente(contenedor, app) {
  // Solo oculta la pantalla: quien de verdad protege los datos es la base (RLS).
  if (app.perfil.role !== 'docente') {
    contenedor.append(h('div', { class: 'hoja angosta' }, h('h1', {}, 'Solo para el docente'),
      h('a', { class: 'boton', href: '#/menu' }, 'Volver al menú')));
    return;
  }
  let alumnos = [];
  let fichas = {};
  const porNivel = (a) => Object.fromEntries(a.progreso.map((p) => [p.level_id, p]));
  const ganadas = (a) => insignias(porNivel(a)).filter((i) => i.ganada).map((i) => i.nombre);
  const suFichero = (a) => fichas[a.id] ?? { verificadas: 0, incompletas: 0 };
  const publicados = NIVELES.filter((n) => n.cargar);
  const grupo = h('select', { id: 'grupo', onchange: () => { pintarTabla(); pintarErrores(); } }, h('option', { value: '' }, 'Todos'));
  const nivel = h('select', { id: 'nivel', onchange: () => pintarErrores() },
    publicados.map((n) => h('option', { value: n.id }, `${n.id}. ${n.titulo}`)));
  const tabla = h('div', { class: 'tabla-ancha' }, h('p', {}, 'Cargando alumnos…'));
  const errores = h('div', {});
  const visibles = () => alumnos.filter((a) => !grupo.value || a.group_label === grupo.value);

  function pintarTabla() {
    const lista = visibles();
    if (!lista.length) { tabla.replaceChildren(h('p', {}, 'Todavía no hay alumnos registrados.')); return; }
    tabla.replaceChildren(h('table', { class: 'panel' },
      h('thead', {}, h('tr', {}, ['Alumno', 'Grupo', 'Completados', ...publicados.map((n) => `Nivel ${n.id}`), 'Insignias', 'Fichas verificadas / incompletas', 'Intentos', 'Último acceso', 'Contraseña'].map((t) => h('th', {}, t)))),
      h('tbody', {}, lista.map((a) => h('tr', {},
        h('td', {}, a.display_name, h('small', {}, a.username)), h('td', {}, a.group_label ?? '—'), h('td', {}, String(completados(a))),
        publicados.map((n) => {
          const p = a.progreso.find((x) => x.level_id === n.id);
          return h('td', {}, p ? [`${num(p.best_score)} `, insignia(p.best_rank)] : '—');
        }),
        h('td', {}, ganadas(a).join(', ') || '—'), h('td', {}, `${suFichero(a).verificadas} / ${suFichero(a).incompletas}`),
        h('td', {}, String(intentos(a))), h('td', {}, fecha(a.last_seen_at)),
        h('td', {}, boton('Restablecer', () => restablecer(a), 'secundario chico')))))));
  }

  // ── Liberación de niveles ──
  const avisoLiberar = h('p', { class: 'error', role: 'alert' });
  const interruptores = h('div', { class: 'liberacion' }, h('p', {}, 'Cargando niveles…'));
  function pintarLiberacion(filas) {
    interruptores.replaceChildren(...NIVELES.map((n) => {
      const fila = filas.find((f) => f.level_id === n.id);
      const detalle = h('small', {});
      const describir = (f) => {
        detalle.textContent = !n.cargar ? 'Aún no está construido' : f?.released ? `Abierto desde el ${fecha(f.released_at)}` : 'Cerrado para los alumnos';
      };
      const control = h('input', { type: 'checkbox', role: 'switch', disabled: !n.cargar || !fila, onchange: async () => {
        control.disabled = true;
        avisoLiberar.textContent = '';
        try {
          describir(await api.liberarNivel(n.id, control.checked));
        } catch (x) {
          control.checked = !control.checked; // el servidor no lo aceptó: se muestra lo que sigue vigente
          avisoLiberar.textContent = x.message;
        }
        control.disabled = false;
        control.focus();
      } });
      control.checked = Boolean(fila?.released);
      describir(fila);
      return h('label', { class: n.cargar ? '' : 'vacio' }, control, h('span', {}, h('strong', {}, `${n.id}. ${n.titulo}`), detalle));
    }));
  }

  let consulta = 0;
  async function pintarErrores() {
    const turno = ++consulta;
    errores.replaceChildren(h('p', {}, 'Cargando…'));
    try {
      const n = publicados.find((x) => x.id === Number(nivel.value));
      const [filas, modulo] = await Promise.all([api.erroresFrecuentes(n.id, grupo.value), n.cargar()]);
      if (turno !== consulta) return; // ya se pidió otro filtro
      errores.replaceChildren(filas.length === 0 ? h('p', {}, 'Aún no hay intentos en este nivel.')
        : h('div', { class: 'tabla-ancha' }, h('table', { class: 'aprovechamiento' },
          h('thead', {}, h('tr', {}, ['Reactivo', 'Con error', 'Puntaje promedio'].map((t) => h('th', {}, t)))),
          h('tbody', {}, filas.map((f) => h('tr', {}, h('th', {}, modulo.default.reactivos[f.reactivo] ?? f.reactivo),
            h('td', {}, `${f.con_error} de ${f.respuestas} (${Math.round(100 * f.con_error / f.respuestas)} %)`),
            h('td', {}, h('meter', { min: 0, max: 100, low: 60, high: 85, optimum: 100, value: f.aprovechamiento, 'aria-hidden': 'true' }), `${num(f.aprovechamiento)} %`)))))));
    } catch (x) {
      if (turno === consulta) errores.replaceChildren(h('p', { class: 'error' }, x.message));
    }
  }

  function exportar() {
    const filas = [['Nombre', 'Usuario', 'Grupo', 'Niveles completados',
      ...publicados.flatMap((n) => [`Nivel ${n.id} puntaje`, `Nivel ${n.id} rango`, `Nivel ${n.id} intentos`]), ...insignias({}).map((i) => `Insignia ${i.nombre}`), 'Fichas verificadas', 'Fichas incompletas', 'Intentos totales', 'Último acceso'],
    ...visibles().map((a) => [a.display_name, a.username, a.group_label, completados(a),
      ...publicados.flatMap((n) => {
        const p = a.progreso.find((x) => x.level_id === n.id);
        return p ? [p.best_score, p.best_rank, p.attempts] : ['', '', 0];
      }), ...insignias(porNivel(a)).map((i) => (i.ganada ? 'Sí' : 'No')), suFichero(a).verificadas, suFichero(a).incompletas, intentos(a), a.last_seen_at ? fecha(a.last_seen_at) : ''])];
    const url = URL.createObjectURL(new Blob([aCSV(filas)], { type: 'text/csv;charset=utf-8' }));
    h('a', { href: url, download: `prefab-sim-${new Date().toISOString().slice(0, 10)}.csv` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function restablecer(alumno) {
    const campo = h('input', { id: 'temporal', type: 'password', minlength: 8, maxlength: 72, required: true, autocomplete: 'new-password' });
    const aviso = h('p', { class: 'error', role: 'alert' });
    const guardar = boton('Restablecer', null, '', { type: 'submit', form: 'form-restablecer' });
    const formulario = h('form', { id: 'form-restablecer', onsubmit: async (e) => {
      e.preventDefault();
      guardar.disabled = true;
      aviso.textContent = '';
      try {
        await api.restablecerContrasena(alumno.id, campo.value);
        formulario.replaceChildren(h('p', {}, 'Listo. Comunica la contraseña al alumno en persona y pídele que la cambie en «Mi progreso».'));
        guardar.remove();
      } catch (x) {
        aviso.textContent = x.message;
        guardar.disabled = false;
      }
    } }, h('p', {}, `${alumno.display_name} (usuario: ${alumno.username})`),
    h('div', { class: 'campo' }, h('label', { for: 'temporal' }, 'Contraseña temporal', h('small', {}, 'Mínimo 8 caracteres.')), campo), aviso);
    const d = dialogo('Restablecer contraseña', formulario, [boton('Cerrar', () => d.close(), 'secundario'), guardar]);
  }

  contenedor.append(
    h('div', { class: 'hoja' }, h('h1', {}, 'Panel docente'),
      h('div', { class: 'filtros' }, h('div', {}, h('label', { for: 'grupo' }, 'Grupo'), grupo),
        boton('Exportar CSV', exportar, 'secundario'), h('a', { class: 'boton secundario', href: '#/menu' }, 'Volver al menú')),
      tabla),
    h('div', { class: 'hoja' }, h('h2', { style: 'margin-top:0' }, 'Liberación de niveles'),
      h('p', { class: 'nota' }, 'Abre cada nivel después de su clase. El alumno necesita además 300 puntos en el nivel anterior. Cerrar un nivel no borra ningún puntaje. Tú puedes jugar todos los niveles construidos, aunque estén cerrados.'),
      avisoLiberar, interruptores),
    h('div', { class: 'hoja' }, h('h2', { style: 'margin-top:0' }, 'Errores frecuentes'),
      h('p', { class: 'nota' }, 'Incluye todos los intentos, del reactivo con menor puntaje al mayor. Cuenta como error no obtener todos los puntos.'),
      h('div', { class: 'filtros' }, h('div', {}, h('label', { for: 'nivel' }, 'Nivel'), nivel)), errores));

  Promise.all([api.panelAlumnos(), api.panelFichas()]).then(([lista, porAlumno]) => {
    alumnos = lista;
    fichas = porAlumno;
    const grupos = [...new Set(lista.map((a) => a.group_label).filter(Boolean))].sort();
    grupo.append(...grupos.map((g) => h('option', { value: g }, g)));
    pintarTabla();
  }).catch((x) => tabla.replaceChildren(h('p', { class: 'error' }, x.message)));
  api.liberaciones().then((filas) => {
    if (filas) pintarLiberacion(filas);
    else interruptores.replaceChildren(h('p', { class: 'error' }, 'No se pudo consultar la liberación. Revisa tu conexión y recarga.'));
  });
  pintarErrores();
}
