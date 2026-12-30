// Mecánica: completar celdas numéricas de una tabla (3 intentos por celda: 100, 60 y 30 %).
import { h, boton, num, dato } from '../ui.js';
import { factorIntento } from '../puntuacion.js';
import { leerNumero, dentroDeTolerancia } from '../evaluacion.js';

/**
 * datos: { prefijo, datos?:[texto|{t,supuesto}], encabezados:[texto], filas:[{celdas:[texto | {id}]}],
 *          campos:[{id,nombre,esperado,puntos,entero?,decimales?,solucion}], cierre }
 */
export const tabla = (datos) => (ctx) => {
  let intento = 0;
  const abiertos = new Map(datos.campos.map((c) => [c.id, { c, campo: h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'celda', id: `celda-${c.id}`, 'aria-label': c.nombre }) }]));
  const todos = new Map(abiertos);
  const aviso = h('p', { class: 'ayuda', role: 'status' }, `Tolerancia: ±2 %${datos.campos.some((c) => c.entero) ? '; las piezas se piden en número entero exacto' : ''}. Tienes 3 intentos por celda.`);
  const mostrar = (c) => num(c.esperado, c.decimales ?? 2);

  const comprobar = (ev) => {
    ev.preventDefault();
    const valores = new Map([...abiertos].map(([id, x]) => [id, leerNumero(x.campo.value)]));
    const vacio = [...valores].find(([, v]) => v === null);
    if (vacio) {
      aviso.textContent = 'Completa todas las celdas con números. Ejemplo: 1,250.5';
      abiertos.get(vacio[0]).campo.focus();
      return;
    }
    intento += 1;
    let fallas = 0;
    for (const [id, { c, campo }] of [...abiertos]) {
      const bien = c.entero ? valores.get(id) === c.esperado : dentroDeTolerancia(valores.get(id), c.esperado);
      campo.className = `celda ${bien ? 'bien' : 'mal'}`;
      if (!bien) { fallas += 1; ctx.error(); }
      if (bien || intento === 3) {
        ctx.registrar({ id: `${datos.prefijo}-${id}`, puntos: bien ? c.puntos * factorIntento(intento) : 0, max: c.puntos, intentos: intento });
        campo.disabled = true;
        if (!bien) campo.value = mostrar(c);
        abiertos.delete(id);
      }
    }
    if (abiertos.size) {
      aviso.textContent = `${fallas} ${fallas === 1 ? 'celda' : 'celdas'} por corregir, en rojo. Si aciertas ahora obtienes ${Math.round(100 * factorIntento(intento + 1))} % de sus puntos.`;
      [...abiertos.values()][0].campo.focus();
      return;
    }
    enviar.remove();
    aviso.textContent = '';
    ctx.zona.append(h('div', { class: 'procedimiento' }, h('h2', {}, 'Procedimiento'), datos.campos.map((c) => h('p', {}, h('strong', {}, `${c.nombre}: `), c.solucion))));
    ctx.retro(fallas ? 'mal' : intento === 1 ? 'bien' : 'medio', fallas ? 'Se agotaron los intentos' : 'Tabla completa', datos.cierre);
    ctx.completar();
  };
  const enviar = boton('Confirmar', null, 'confirmar grande', { type: 'submit', form: 'form-tabla' });
  ctx.zona.append(datos.datos ? h('ul', { class: 'datos' }, datos.datos.map((d) => h('li', {}, dato(d)))) : '',
    h('form', { id: 'form-tabla', onsubmit: comprobar }, h('div', { class: 'tabla-ancha captura' }, h('table', {},
      h('thead', {}, h('tr', {}, datos.encabezados.map((x) => h('th', {}, x)))),
      h('tbody', {}, datos.filas.map((f) => h('tr', {}, f.celdas.map((x, i) => h(i ? 'td' : 'th', {}, typeof x === 'string' ? x : todos.get(x.id).campo)))))))), aviso);
  ctx.accion(enviar);
};
