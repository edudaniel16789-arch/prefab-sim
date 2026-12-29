import { h, boton, confirmar } from '../core/ui.js';
import { FASES, MAX_PISTAS } from '../core/puntuacion.js';
import { NIVEL_FICHERO, UMBRAL_DESBLOQUEO } from '../../levels/config.js';

const enlace = (href, titulo, detalle, clase) => h('a', { href, class: clase }, h('strong', {}, titulo), detalle);

export function menu(contenedor, app) {
  const salir = async () => {
    const n = app.progreso.pendientes();
    const texto = n
      ? `Tienes ${n} ${n === 1 ? 'resultado' : 'resultados'} sin enviar. Se conservan en este equipo y se enviarán cuando vuelvas a entrar aquí con conexión.`
      : 'Tu avance ya está guardado en la nube.';
    if (await confirmar('¿Cerrar sesión?', texto, 'Cerrar sesión')) app.salir();
  };
  contenedor.append(
    h('div', { class: 'portada' }, h('h1', {}, 'Desafío de Obra'),
      h('p', {}, `Hola, ${app.perfil.display_name}. Cumple contratos y asciende de aprendiz a Residente Jefe.`)),
    h('nav', { class: 'menu', 'aria-label': 'Menú principal' },
      enlace('#/mapa', 'Jugar', 'Mapa de contratos', 'principal'),
      app.perfil.role === 'docente' && enlace('#/docente', 'Panel docente', 'Avance del grupo y errores frecuentes'),
      enlace('#/progreso', 'Mi progreso', 'Puntos, rangos y contraseña'),
      enlace('#/ayuda', 'Cómo se juega', 'Fases, puntos y rangos'),
      enlace('#/fichero', 'Fichero de Proveedores', `Se desbloquea en el Nivel ${NIVEL_FICHERO}`),
      h('button', { type: 'button', onclick: salir }, h('strong', {}, 'Cerrar sesión'), 'Hazlo siempre en equipos compartidos')),
    h('p', { class: 'creditos' }, 'Docente: Ing. Eduardo Daniel Gómez Guerrero · Construcción de Prefabricados (LIC303)'));
}

export function ayuda(contenedor) {
  const detalle = {
    seleccion: 'Clasificas materiales y eliges la solución que cumple los requisitos.',
    calculo: 'Escribes resultados con su unidad. Tolerancia de ±2 % y 3 intentos: 100, 60 y 30 % de los puntos.',
    ejecucion: 'Armas el elemento: ordenas los pasos y colocas las piezas.',
    decisiones: 'Resuelves eventos de obra que cambian presupuesto, tiempo y calidad.',
    eficiencia: 'Suma por terminar a tiempo, cuidar el presupuesto y usar pocas pistas.',
  };
  contenedor.append(h('div', { class: 'hoja' }, h('h1', {}, 'Cómo se juega'),
    h('p', {}, 'Cada nivel es un contrato con cinco fases y hasta 1,000 puntos.'),
    h('div', { class: 'tabla-ancha' }, h('table', {},
      h('thead', {}, h('tr', {}, h('th', {}, 'Fase'), h('th', {}, 'Qué haces'), h('th', {}, 'Puntos'))),
      h('tbody', {}, FASES.map((f, i) => h('tr', {}, h('th', {}, `${i + 1}. ${f.nombre}`), h('td', {}, detalle[f.id]), h('td', {}, String(f.max))))))),
    h('h2', {}, 'Rangos'),
    h('ul', {}, h('li', {}, 'Oro: 850 puntos o más'), h('li', {}, 'Plata: de 600 a 849'), h('li', {}, 'Bronce: de 300 a 599'),
      h('li', {}, 'Menos de 300: contrato no aprobado. Puedes volver a intentarlo.')),
    h('p', {}, `Con ${UMBRAL_DESBLOQUEO} puntos desbloqueas el siguiente nivel. Siempre se conserva tu mejor puntaje.`),
    h('h2', {}, 'Pistas'),
    h('p', {}, `Tienes ${MAX_PISTAS} por nivel. Cada una resta 6 puntos de Eficiencia y cada error resta 2.`),
    h('h2', {}, 'Tu avance'),
    h('p', {}, 'Los resultados se guardan en la nube al terminar cada nivel. Si falla la red, puedes seguir jugando: se envían al reconectar. Un nivel a medias se guarda solo en el dispositivo donde lo empezaste.'),
    h('a', { class: 'boton secundario', href: '#/menu' }, 'Volver al menú')));
}

export function fichero(contenedor) {
  contenedor.append(h('div', { class: 'hoja angosta' }, h('h1', {}, 'Fichero de Proveedores'),
    h('p', {}, `Se desbloquea en el Nivel ${NIVEL_FICHERO}. Ahí empezarás a reunir fichas de proveedores para comparar materiales.`),
    boton('Volver al menú', () => { location.hash = '#/menu'; }, 'secundario')));
}
