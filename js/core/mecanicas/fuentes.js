// Mecánica: citar fuentes del Fichero de Proveedores del propio alumno.
import { h, boton, num } from '../ui.js';

/** datos: { id, max, meta, cierre }. Usa ctx.fichas: [{id,titulo,estado}] */
export const puntosFuentes = (verificadas, { max, meta }) => (max * Math.min(verificadas, meta)) / meta;
export const fuentes = (datos) => (ctx) => {
  const marcadas = new Set();
  const botones = ctx.fichas.map((f) => h('button', { type: 'button', class: 'opcion', 'data-ficha': f.estado ?? 'falta', 'aria-pressed': 'false', disabled: !f.estado, onclick: (e) => {
    if (marcadas.has(f)) marcadas.delete(f); else marcadas.add(f);
    e.currentTarget.setAttribute('aria-pressed', String(marcadas.has(f)));
  } }, f.titulo, h('small', {}, { verificada: 'Verificada', incompleta: 'Incompleta: no respalda un dato' }[f.estado] ?? 'Aún no la tienes')));
  const confirmar = boton('Confirmar', () => {
    confirmar.remove();
    botones.forEach((b) => { b.disabled = true; });
    const buenas = [...marcadas].filter((f) => f.estado === 'verificada').length;
    const dudosas = marcadas.size - buenas;
    const puntos = puntosFuentes(Math.max(0, buenas - dudosas), datos);
    if (puntos < datos.max) ctx.error();
    ctx.registrar({ id: datos.id, puntos, max: datos.max });
    ctx.retro(puntos === datos.max ? 'bien' : puntos ? 'medio' : 'mal', `${buenas} fuentes verificadas: +${num(puntos, 1)} de ${datos.max} puntos`,
      dudosas ? `Citaste ${dudosas} ${dudosas === 1 ? 'ficha incompleta' : 'fichas incompletas'}: cada una resta una fuente.` : 'Solo citaste fichas verificadas.', datos.cierre);
    ctx.completar();
  }, 'confirmar grande');
  ctx.zona.append(h('p', { class: 'ayuda' }, `Marca las fichas verificadas que citarás. Con ${datos.meta} o más obtienes todos los puntos.`), h('div', { class: 'opciones dobles' }, botones));
  ctx.accion(confirmar);
};
