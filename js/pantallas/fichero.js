// Fichero de Proveedores: cuadrícula, ficha completa y revisión de una ficha nueva.
import { h, boton, sonar, supuesto } from '../core/ui.js';
import { icono } from '../core/iconos.js';
import { FICHAS, CAMPOS, revisarFicha } from '../../levels/fichas.js';
import { contarFichas } from '../core/fichero.js';
import { NIVELES, NIVEL_FICHERO, ficheroAbierto } from '../../levels/config.js';

const ESTADO = { verificada: 'Verificada', incompleta: 'Incompleta' };
const AVISO = 'Proveedor ficticio para práctica; no es una empresa real.';
const guia = () => h('div', { class: 'hoja' }, h('h2', { style: 'margin-top:0' }, 'Cómo llenarla en el mundo real'),
  h('ul', {}, ['Busca al fabricante o distribuidor y anota un contacto que responda.', 'Escribe el producto con sus medidas y su presentación.',
    'Copia las propiedades de la ficha técnica y compáralas con lo que pide tu proyecto.', 'Anota el precio con unidad, fecha y si incluye IVA.',
    'Pregunta tiempo de entrega, mínimo de compra y quién paga el flete.', 'Guarda la fuente: ficha técnica, versión y fecha.'].map((t) => h('li', {}, t))),
  h('p', { class: 'nota' }, 'Estas fichas son de práctica. No sustituyen el fichero con proveedores reales que entregas en el curso.'));

function cuadricula(contenedor, app) {
  const fichas = app.fichero.todas();
  const c = contarFichas(fichas);
  contenedor.append(
    h('div', { class: 'cabecera' }, h('a', { class: 'boton', href: '#/menu', 'aria-label': 'Volver al menú' }, icono('volver')), h('h1', {}, 'Fichero de Proveedores'),
      h('span', { class: 'contador', 'aria-label': `${c.verificadas} de ${FICHAS.length} fichas verificadas` }, icono('hecho'), `${c.verificadas}/${FICHAS.length}`)),
    h('div', { class: 'hoja' }, h('p', {}, 'Obtienes una ficha al terminar cada nivel, del 5 al 14. Encuentra sus inconsistencias para verificarla.'),
      h('div', { class: 'fichero' }, FICHAS.map((f) => {
        const estado = fichas[f.id];
        const dentro = [icono(estado ? 'documento' : 'candado'), h('strong', {}, f.tema), h('span', {}, estado ? ESTADO[estado] : `Termina el nivel ${f.nivel}`)];
        return estado ? h('a', { class: `carpeta ${estado}`, href: `#/fichero/${f.id}` }, dentro) : h('div', { class: 'carpeta cerrada' }, dentro);
      })), h('p', { class: 'nota' }, AVISO)), guia());
}

function detalle(contenedor, app, f) {
  const estado = app.fichero.todas()[f.id];
  const revisar = estado === 'incompleta' && app.fichero.porRevisar(f.id);
  const marcados = new Set();
  const aviso = h('p', { class: 'ayuda', role: 'status' }, revisar ? 'Toca los campos con un problema: puede haber uno o dos.'
    : estado === 'verificada' ? 'Ficha verificada: ya muestra los datos corregidos.' : `Incompleta: tiene datos sin resolver. Vuelve a jugar el nivel ${f.nivel} para revisarla otra vez.`);
  const filas = CAMPOS.map((c) => {
    const valor = estado === 'verificada' && f.falla[c.id] ? f.falla[c.id][1] : f.valores[c.id];
    const dentro = [h('strong', {}, c.nombre), h('span', {}, valor)];
    return revisar ? h('button', { type: 'button', class: 'dato-ficha', 'data-campo': c.id, 'aria-pressed': 'false', onclick: (e) => {
      if (marcados.has(c.id)) marcados.delete(c.id); else marcados.add(c.id);
      e.currentTarget.setAttribute('aria-pressed', String(marcados.has(c.id)));
      confirmar.disabled = marcados.size === 0;
    } }, dentro) : h('div', { class: 'dato-ficha' }, dentro, estado === 'verificada' && f.falla[c.id] && h('small', {}, `Se corrigió. ${f.falla[c.id][0]}`));
  });
  const confirmar = boton('Confirmar revisión', () => {
    const r = revisarFicha(f, marcados);
    app.fichero.marcarRevision(f.id, false);
    app.fichero.poner(f.id, r.estado);
    sonar(r.estado === 'verificada' ? 'bien' : 'medio');
    contenedor.replaceChildren();
    detalle(contenedor, app, f);
    if (r.estado === 'incompleta') contenedor.querySelector('.ficha-proveedor .ayuda').textContent = `Encontraste ${r.encontrados} de ${r.total}${r.demas ? ` y marcaste ${r.demas} de más` : ''}. La ficha queda incompleta. Vuelve a jugar el nivel ${f.nivel} para revisarla otra vez.`;
    window.scrollTo(0, 0);
  }, 'confirmar', { disabled: true });
  contenedor.append(h('div', { class: `hoja ficha-proveedor ${estado}` },
    h('p', { class: 'rotulo' }, revisar ? 'Nueva ficha de proveedor' : `Ficha del nivel ${f.nivel} · ${ESTADO[estado]}`), h('h1', {}, f.tema),
    h('p', { class: 'aviso-ficticio' }, icono('alerta'), AVISO), h('p', { class: 'situacion' }, f.contrato), aviso,
    h('div', { class: 'datos-ficha' }, filas), h('p', { class: 'nota' }, supuesto(), ' Precios, plazos y propiedades inventados para practicar.'),
    h('div', { class: 'acciones' }, revisar && confirmar, h('a', { class: `boton${revisar ? ' secundario' : ''}`, href: '#/fichero' }, 'Ver el Fichero'),
      h('a', { class: 'boton secundario', href: '#/mapa' }, 'Volver al mapa'))), revisar ? '' : guia());
}

export function fichero(contenedor, app, parametro) {
  if (!ficheroAbierto(app)) {
    contenedor.append(h('div', { class: 'hoja angosta' }, h('h1', {}, 'Fichero de Proveedores'),
      h('p', {}, `Se abre con el nivel ${NIVEL_FICHERO}: ${NIVELES[NIVEL_FICHERO - 1].titulo}. Ahí empezarás a reunir fichas para comparar materiales.`),
      h('a', { class: 'boton secundario', href: '#/menu' }, 'Volver al menú')));
    return;
  }
  const f = FICHAS.find((x) => x.id === parametro);
  if (f && app.fichero.todas()[f.id]) detalle(contenedor, app, f); else cuadricula(contenedor, app);
}
