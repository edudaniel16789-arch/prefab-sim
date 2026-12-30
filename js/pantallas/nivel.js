// Contrato, partida y resultados de cualquier nivel.
import { h, boton, claseRango, num, pesos, reloj } from '../core/ui.js';
import { icono, escudo, copa } from '../core/iconos.js';
import { jefe, medalla } from '../core/jefes.js';
import { FICHAS } from '../../levels/fichas.js';
import { FASES, rango } from '../core/puntuacion.js';
import { jugar } from '../core/motor.js';
import { NIVELES, UMBRAL_DESBLOQUEO, UMBRAL_INSIGNIA, estrellas } from '../../levels/config.js';

const COLORES = ['#ffc51a', '#e2503f', '#2e9e3f', '#2374c9', '#f0801f', '#ffffff'];
const confeti = () => h('div', { class: 'confeti', 'aria-hidden': 'true' }, Array.from({ length: 36 }, (_, i) => h('i', {
  style: `left:${(i * 37) % 100}%;background:${COLORES[i % 6]};animation-duration:${2.4 + (i % 7) * 0.3}s;animation-delay:${(i % 9) * 0.14}s`,
})));

export function nivel(contenedor, app, parametro) {
  const ficha = NIVELES.find((n) => n.id === Number(parametro));
  const progreso = app.progreso;
  if (!ficha || !['disponible', 'completado'].includes(app.estado(ficha))) {
    contenedor.append(h('div', { class: 'hoja angosta' }, h('h1', {}, 'Este contrato aún no está disponible'),
      h('a', { class: 'boton', href: '#/mapa' }, 'Volver al mapa')));
    return null;
  }
  let vivo = true;
  let desmontarJuego = null;
  let anterior = null; // mejor puntaje antes de la partida en curso
  contenedor.append(h('p', { class: 'cargando' }, 'Cargando contrato…'));

  ficha.cargar().then(({ default: datos }) => {
    if (vivo) contrato(datos);
  }).catch(() => {
    if (vivo) contenedor.replaceChildren(h('div', { class: 'hoja angosta' }, h('h1', {}, 'No se pudo cargar el nivel'),
      h('p', {}, 'Revisa tu conexión y recarga la página.'), boton('Recargar', () => location.reload())));
  });

  function contrato(datos) {
    const c = datos.contrato;
    const guardada = progreso.partida.leer(datos.id);
    const enCurso = guardada?.version === datos.version && guardada.paso > 0;
    const j = datos.jefe;
    contenedor.replaceChildren(h('div', { class: `hoja contrato${j ? ' de-jefe' : ''}` },
      j && h('div', { class: 'entrada-jefe' }, jefe(j.figura), h('div', {}, h('p', { class: 'rotulo' }, ficha.jefe), h('strong', {}, j.nombre), h('p', { class: 'globo' }, j.saludo))),
      h('p', { class: 'rotulo' }, `Contrato del Nivel ${datos.id}`), h('h1', {}, ficha.titulo),
      h('p', {}, c.descripcion),
      h('dl', {}, [['Cliente', c.cliente], ['Presupuesto base', pesos(datos.costoBase)], ['Plazo máximo', `${datos.plazoMaximo} días`],
        ['Tiempo de juego', `${datos.objetivoMin} minutos`]].map(([t, d]) => h('div', {}, h('dt', {}, t), h('dd', {}, d)))),
      h('h2', {}, 'Requisitos del cliente'), h('ul', {}, c.requisitos.map((r) => h('li', {}, r))),
      h('p', {}, c.glosario), h('p', { class: 'nota' }, c.aviso),
      h('div', { class: 'acciones' },
        boton(enCurso ? 'Continuar contrato' : j ? 'Aceptar el reto' : 'Aceptar contrato', () => empezar(datos), 'confirmar grande'),
        enCurso && boton('Empezar de nuevo', () => { progreso.partida.borrar(datos.id); empezar(datos); }, 'secundario'),
        h('a', { class: 'boton secundario', href: '#/mapa' }, 'Volver al mapa'))));
  }

  function empezar(datos) {
    desmontarJuego = jugar(datos, {
      titulo: ficha.titulo, contenedor, partida: progreso.partida,
      fichas: FICHAS.filter((f) => f.nivel < datos.id).map((f) => ({ id: f.id, titulo: f.tema, estado: app.fichero.todas()[f.id] })),
      alGuardar: (intento) => {
        const nueva = FICHAS.find((f) => f.nivel === datos.id);
        if (nueva && app.fichero.todas()[nueva.id] !== 'verificada') {
          app.fichero.marcarRevision(nueva.id, true);
          app.fichero.poner(nueva.id, 'incompleta');
        }
        anterior = progreso.niveles()[datos.id]?.best_score ?? null;
        const envio = progreso.guardarIntento(intento);
        app.pintarBarra();
        return envio;
      },
      alMostrarResultado: (intento, guardado) => resultados(datos, intento, guardado),
      alSalir: () => { location.hash = '#/mapa'; },
    });
  }

  function resultados(datos, intento, guardado) {
    const d = intento.breakdown;
    const aprobado = intento.score >= UMBRAL_DESBLOQUEO;
    const estado = h('p', { class: 'nota', role: 'status' }, 'Guardando en la nube…');
    guardado.then((enviado) => {
      estado.textContent = enviado ? 'Resultado guardado en la nube.'
        : 'Sin conexión: el resultado quedó en este dispositivo y se enviará al reconectar.';
      app.pintarBarra();
    });
    const errores = d.reactivos.filter((r) => r.puntos < r.max).sort((a, b) => (b.max - b.puntos) - (a.max - a.puntos)).slice(0, 5);
    const fueraDePlazo = d.indicadores.tiempo > datos.plazoMaximo;

    const puesto = rango(intento.score);
    const ultimoDelMundo = NIVELES.find((n) => n.id === datos.id + 1)?.mundo !== ficha.mundo;

    const nuevaFicha = FICHAS.find((f) => f.nivel === datos.id && app.fichero.porRevisar(f.id));
    const conInsignia = intento.score >= UMBRAL_INSIGNIA;

    contenedor.replaceChildren(
      h('div', { class: 'hoja final' },
        h('div', { class: `cinta${aprobado ? '' : ' sobria'}` }, aprobado && copa(), h('h1', {}, aprobado ? '¡Contrato Completado!' : 'Contrato no aprobado')),
        h('p', { class: 'rotulo', style: 'text-align:center' }, `Nivel ${datos.id}: ${ficha.titulo}`),
        h('div', { class: 'final-cuerpo' },
          h('div', {}, escudo(puesto), h('span', { class: `rango-cinta ${claseRango(puesto)}` }, aprobado ? puesto : 'Sin rango')),
          h('div', { class: 'puntaje-caja' }, h('span', {}, 'Puntuación Final'),
            h('div', {}, h('span', { class: 'puntaje' }, num(intento.score)), h('small', {}, ' / 1,000')),
            aprobado ? h('div', { class: 'estrellas', role: 'img', 'aria-label': `${estrellas(intento.score)} de 3 estrellas` },
              [1, 2, 3].map((i) => icono(i <= estrellas(intento.score) ? 'estrella' : 'estrellaVacia')))
              : h('p', {}, `Repasa los errores y vuelve a intentarlo. Necesitas ${UMBRAL_DESBLOQUEO} puntos.`),
            anterior !== null && intento.score > anterior && h('span', { class: 'record' }, '¡Nuevo récord!'), estado),
          h('div', { class: 'desglose' }, h('h2', {}, 'Desglose por fase'), FASES.map((f) => {
            const { puntos } = d.fases[f.id];
            return h('div', {}, icono(puntos >= f.max * 0.6 ? 'hecho' : 'parcial'), h('span', {}, f.nombre), h('span', {}, `${puntos} / ${f.max}`));
          }))),
        datos.jefe && h('div', { class: 'entrada-jefe' }, jefe(datos.jefe.figura, aprobado), h('div', {}, h('strong', {}, aprobado ? `¡Venciste a ${datos.jefe.nombre}!` : `${datos.jefe.nombre} resistió`),
          h('p', {}, conInsignia ? `Ganaste la insignia ${ficha.insignia.nombre}.` : `La insignia ${ficha.insignia.nombre} se obtiene con ${UMBRAL_INSIGNIA} puntos.`)), medalla(ficha.insignia.sigla, conInsignia)),
        h('div', { class: 'errores' }, icono('alerta'), h('div', {}, h('h2', {}, 'Errores principales'),
          errores.length ? h('ul', {}, errores.map((r) => h('li', {}, `${datos.reactivos[r.id] ?? r.id}: ${num(r.puntos, 1)} de ${num(r.max, 1)} puntos`)))
            : 'Ninguno: todos los reactivos con puntaje completo.')),
        h('p', {}, `Eficiencia: tiempo ${num(d.eficiencia.tiempo)}/40, presupuesto ${num(d.eficiencia.presupuesto)}/30, pistas y errores ${num(d.eficiencia.precision)}/30.`),
        h('p', {}, `Cierre de obra: ${pesos(d.indicadores.presupuesto)}, ${num(d.indicadores.tiempo, 1)} días, calidad ${num(d.indicadores.calidad)} %. Jugaste ${reloj(intento.duration_seconds)} min, con ${d.pistas} ${d.pistas === 1 ? 'pista' : 'pistas'} y ${d.errores} ${d.errores === 1 ? 'error' : 'errores'}.`),
        fueraDePlazo && h('p', { class: 'error' }, `La obra terminó después del plazo de ${datos.plazoMaximo} días.`),
        h('div', { class: 'acciones' },
          nuevaFicha && h('a', { class: 'boton', href: `#/fichero/${nuevaFicha.id}` }, icono('documento'), 'Nueva ficha de proveedor'),
          aprobado && ultimoDelMundo && h('a', { class: 'boton confirmar', href: ficha.id === NIVELES.length ? '#/curso' : `#/mundo/${ficha.mundo}` }, icono('palomita'), ficha.id === NIVELES.length ? '¡Curso completado!' : `¡Mundo ${ficha.mundo} completado!`),
          h('a', { class: 'boton marino', href: '#/mapa' }, icono('mapa'), 'Volver al Mapa'),
          boton([icono('reintentar'), 'Reintentar'], () => contrato(datos)))),
      h('div', { class: 'hoja' }, h('h1', {}, 'Resumen técnico'),
        datos.cierre.tablas.map((t) => [h('h2', {}, t.titulo),
          h('div', { class: 'tabla-ancha' }, h('table', {}, h('thead', {}, h('tr', {}, t.encabezados.map((x) => h('th', {}, x)))),
            h('tbody', {}, t.filas.map(([a, ...resto]) => h('tr', {}, h('th', {}, a), resto.map((x) => h('td', {}, x))))))),
          t.nota && h('p', { class: 'nota' }, t.nota)]),
        h('p', { class: 'nota' }, datos.contrato.aviso),
        h('p', { class: 'frase' }, datos.cierre.frase),
        h('h2', {}, 'Para reflexionar (sin puntos)'), h('p', {}, datos.cierre.reflexion),
        h('p', { class: 'nota' }, 'Coméntalo en clase con tu docente.')),
      aprobado ? confeti() : '');
    window.scrollTo(0, 0);
  }

  return () => { vivo = false; desmontarJuego?.(); };
}
