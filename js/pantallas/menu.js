import { h, num } from '../core/ui.js';
import { icono, escudo, logo, bodegon } from '../core/iconos.js';
import { medalla } from '../core/jefes.js';
import { contarFichas } from '../core/fichero.js';
import { FASES, MAX_PISTAS } from '../core/puntuacion.js';
import { NIVELES, NIVEL_FICHERO, UMBRAL_DESBLOQUEO, UMBRAL_INSIGNIA, resumenGlobal, insignias, ficheroAbierto } from '../../levels/config.js';

const baldosa = (href, figura, texto, clase = '') => h('a', { href, class: `baldosa ${clase}` }, icono(figura), texto);

export const barraLlena = (parte, etiqueta) => h('div', { class: 'barra-llena', role: 'img', 'aria-label': etiqueta },
  h('i', { style: `width:${Math.round(100 * parte)}%` }));

/** Las tres insignias de jefe, ganadas o por ganar. */
export const vitrina = (progreso) => h('div', { class: 'vitrina', role: 'group', 'aria-label': 'Insignias de jefe' }, insignias(progreso).map((i) => h('div', { class: i.ganada ? 'ganada' : '' },
  medalla(i.sigla, i.ganada), h('span', {}, h('strong', {}, i.nombre), i.ganada ? 'Obtenida' : `Nivel ${i.nivel}`))));

export function menu(contenedor, app) {
  const progreso = app.progreso.niveles();
  const verificadas = contarFichas(app.fichero.todas()).verificadas;
  const g = resumenGlobal(progreso);
  const porcentaje = Math.round((100 * g.completados) / g.total);
  const siguiente = NIVELES.find((n) => app.estado(n) === 'disponible');
  contenedor.append(
    h('div', { class: 'portal' },
      h('div', { class: 'portal-arte' }, h('h1', { style: 'margin:0' }, logo()), bodegon()),
      h('div', {},
        h('div', { class: 'hoja tarjeta-perfil' },
          h('div', { class: 'saludo' }, icono('usuario'), h('span', {}, `¡Bienvenido, ${app.perfil.display_name}!`)),
          h('div', { class: 'cifras' },
            h('div', { class: 'cifra' }, escudo(g.rango), h('div', {}, h('span', {}, 'Rango'), h('strong', {}, g.rango))),
            h('div', { class: 'cifra' }, icono('estrella'), h('div', {}, h('span', {}, 'Puntos'), h('strong', {}, num(g.puntos))))),
          h('div', { class: 'progreso-barra' }, barraLlena(g.completados / g.total, `Progreso: ${porcentaje} %`), h('span', {}, `${porcentaje} %`)),
          h('p', { class: 'nota', style: 'margin:.3rem 0 0' }, `${g.completados} de ${g.total} contratos completados`), vitrina(progreso)),
        h('a', { class: 'boton continuar', href: siguiente ? `#/nivel/${siguiente.id}` : '#/mapa' }, icono('jugar'),
          h('span', {}, 'Continuar Contrato', h('small', {}, siguiente ? `Nivel ${siguiente.id}: ${siguiente.titulo}` : 'Ver el mapa de niveles'))),
        h('nav', { class: 'baldosas', 'aria-label': 'Menú principal' },
          app.perfil.role === 'docente' && baldosa('#/docente', 'panel', 'Panel docente', 'docente'),
          baldosa('#/mapa', 'mapa', 'Mapa de Niveles'), baldosa('#/progreso', 'barras', 'Mi Progreso'),
          baldosa('#/ayuda', 'ayuda', 'Cómo se Juega'),
          ficheroAbierto(app) ? h('a', { href: '#/fichero', class: 'baldosa' }, icono('documento'), 'Fichero de Proveedores', h('small', {}, `${verificadas} ${verificadas === 1 ? 'verificada' : 'verificadas'}`))
            : h('a', { href: '#/fichero', class: 'baldosa cerrada' }, icono('candado'), 'Fichero de Proveedores', h('small', {}, `Nivel ${NIVEL_FICHERO}`))))),
    h('p', { class: 'creditos' }, 'Docente: Ing. Eduardo Daniel Gómez Guerrero · Construcción de Prefabricados (LIC303)'));
}

export function ayuda(contenedor) {
  const detalle = {
    seleccion: ['caja', 'Identificas materiales y eliges lo que cumple los requisitos.'],
    calculo: ['barras', 'Escribes el resultado con su unidad. Tolerancia de ±2 % y 3 intentos: 100, 60 y 30 % de los puntos.'],
    ejecucion: ['casco', 'Armas, ordenas, mides o izas las piezas.'],
    decisiones: ['alerta', 'Resuelves eventos que cambian presupuesto, tiempo y calidad.'],
    eficiencia: ['reloj', 'Suma por terminar a tiempo, cuidar el presupuesto y usar pocas pistas.'],
  };
  contenedor.append(h('div', { class: 'hoja' },
    h('div', { class: 'portal', style: 'grid-template-columns:1fr auto' },
      h('div', {}, h('h1', {}, 'Cómo se juega'), h('p', { class: 'situacion' }, 'Cada nivel es un contrato con cinco fases y hasta 1,000 puntos.')),
      h('div', { class: 'portal-arte', style: 'width:190px' }, bodegon('piensa'))),
    h('div', { class: 'fases-ayuda' }, FASES.map((f, i) => h('div', {}, icono(detalle[f.id][0]), h('strong', {}, `${i + 1}. ${f.nombre}`),
      h('b', {}, `${f.max} puntos`), h('p', {}, detalle[f.id][1])))),
    h('h2', {}, 'Rangos'),
    h('div', { class: 'rangos-ayuda' }, [['Oro', '850 o más'], ['Plata', '600 a 849'], ['Bronce', '300 a 599'], ['', 'Menos de 300: no aprobado']]
      .map(([r, t]) => h('div', {}, escudo(r), r ? `${r}: ${t}` : t))),
    h('p', { style: 'margin-top:1rem' }, `Con ${UMBRAL_DESBLOQUEO} puntos desbloqueas el siguiente nivel, en cuanto tu docente lo libere. Siempre se conserva tu mejor puntaje.`),
    h('h2', {}, 'Jefes e insignias'),
    h('p', {}, `Los niveles 5, 10 y 14 son de jefe: repasan lo anterior con preguntas nuevas y su objetivo es de 20 minutos. Con ${UMBRAL_INSIGNIA} puntos ganas su insignia.`),
    h('h2', {}, 'Fichero de Proveedores'),
    h('p', {}, 'Desde el nivel 5, cada contrato terminado te da una ficha ficticia con uno o dos problemas. Si los encuentras todos, queda verificada. No da puntos.'),
    h('h2', {}, 'Pistas'),
    h('p', {}, `Tienes ${MAX_PISTAS} por nivel. Cada una resta 6 puntos de Eficiencia y cada error resta 2.`),
    h('h2', {}, 'Tu avance'),
    h('p', {}, 'Los resultados se guardan en la nube al terminar cada nivel. Si falla la red, puedes seguir jugando: se envían al reconectar. Un nivel a medias se guarda solo en el dispositivo donde lo empezaste.'),
    h('div', { class: 'acciones' }, h('a', { class: 'boton', href: '#/mapa' }, 'Ir al mapa'), h('a', { class: 'boton secundario', href: '#/menu' }, 'Volver al menú'))));
}
