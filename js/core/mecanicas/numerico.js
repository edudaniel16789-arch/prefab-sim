// Mecánica: escribir un resultado numérico con su unidad (3 intentos: 100, 60 y 30 %).
import { h, boton, dato } from '../ui.js';
import { factorIntento } from '../puntuacion.js';
import { leerNumero, dentroDeTolerancia } from '../evaluacion.js';

/**
 * datos: { id, max, enunciado, entero?, signo?, datos:[texto | {t, supuesto}], formula?, apoyo?: () => Element, esperado, unidad, unidades:[...],
 *          diagnosticos:[{valor,texto}], solucion:[texto], extra?: [texto] }
 */
export const numerico = (datos) => (ctx) => {
  let intento = 0;
  const campo = h('input', { type: 'text', inputmode: datos.signo ? 'text' : 'decimal', autocomplete: 'off', id: 'respuesta', placeholder: 'Resultado' });
  const unidad = h('select', { 'aria-label': 'Unidad' }, h('option', { value: '' }, 'Unidad…'),
    datos.unidades.map((u) => h('option', { value: u }, u)));
  const aviso = h('p', { class: 'ayuda', role: 'status' }, datos.entero ? 'Se pide el número entero exacto. Tienes 3 intentos.' : 'Tolerancia: ±2 %. Tienes 3 intentos.');

  const cerrar = (puntos) => {
    ctx.registrar({ id: datos.id, puntos, max: datos.max, intentos: intento });
    [campo, unidad, enviar].forEach((x) => { x.disabled = true; });
    aviso.textContent = '';
    ctx.zona.append(h('div', { class: 'procedimiento' }, h('h2', {}, 'Procedimiento'),
      datos.solucion.map((l) => h('p', {}, l))));
    if (datos.extra) ctx.retro('info', 'Para la obra', ...datos.extra);
    ctx.completar();
  };

  const comprobar = (ev) => {
    ev.preventDefault();
    const valor = leerNumero(campo.value);
    // Lo que no se puede leer no gasta intento.
    if (valor === null) {
      aviso.textContent = 'Escribe solo el número, con punto decimal. Ejemplo: 1,250.5';
      campo.focus();
      return;
    }
    if (!unidad.value) {
      aviso.textContent = 'Falta elegir la unidad.';
      unidad.focus();
      return;
    }
    intento += 1;
    const bienNumero = datos.entero ? valor === datos.esperado : dentroDeTolerancia(valor, datos.esperado);
    const bienUnidad = unidad.value === datos.unidad;
    if (bienNumero && bienUnidad) {
      const puntos = datos.max * factorIntento(intento);
      ctx.retro('bien', `Correcto: +${puntos} puntos`);
      cerrar(puntos);
      return;
    }
    ctx.error();
    const causa = bienNumero
      ? 'El número es correcto, pero la unidad no corresponde a la operación.'
      : datos.diagnosticos?.find((d) => dentroDeTolerancia(valor, d.valor, datos.entero ? 0.001 : undefined))?.texto
        ?? 'El resultado no coincide. Revisa los datos y la operación.';
    if (intento >= 3) {
      ctx.retro('mal', 'Se agotaron los intentos', causa);
      cerrar(0);
    } else {
      ctx.retro('mal', `Intento ${intento} de 3`, causa);
      aviso.textContent = `Si aciertas ahora obtienes ${datos.max * factorIntento(intento + 1)} puntos.`;
      campo.select();
    }
  };
  const enviar = boton('Confirmar', null, 'confirmar grande', { type: 'submit', form: 'form-respuesta' });

  ctx.zona.append(
    h('ul', { class: 'datos' }, datos.datos.map((d) => h('li', {}, dato(d)))),
    datos.formula ? h('p', { class: 'formula' }, datos.formula) : '',
    h('form', { class: 'respuesta', id: 'form-respuesta', onsubmit: comprobar },
      h('label', { for: 'respuesta' }, datos.enunciado),
      h('div', { class: 'fila' }, campo, unidad)),
    aviso, datos.apoyo?.() ?? '');
  ctx.accion(enviar);
};
