import { h, boton } from '../core/ui.js';
import { logo, bodegon } from '../core/iconos.js';
import * as api from '../core/api.js';

const campo = (id, etiqueta, nota, atributos) => h('div', { class: 'campo' },
  h('label', { for: id }, etiqueta, nota && h('small', {}, nota)),
  h('input', { id, name: id, type: 'text', required: true, ...atributos }));

export function acceso(contenedor, app) {
  const cuerpo = h('div', {});
  const pestana = (texto, modo) => h('button', { type: 'button', role: 'tab', 'data-modo': modo, onclick: () => mostrar(modo) }, texto);
  const pestanas = h('div', { class: 'pestanas', role: 'tablist' }, pestana('Iniciar sesión', 'entrar'), pestana('Registrarse', 'registro'));

  function mostrar(modo) {
    for (const p of pestanas.children) p.setAttribute('aria-selected', String(p.dataset.modo === modo));
    const registro = modo === 'registro';
    const error = h('p', { class: 'error', role: 'alert' });
    const enviar = boton(registro ? 'Crear cuenta' : 'Entrar', null, 'grande', { type: 'submit' });
    const usuario = campo('usuario', 'Usuario', registro ? 'De 3 a 30 letras minúsculas o números, sin acentos ni espacios.' : null,
      { autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 30 });
    const contrasena = campo('contrasena', 'Contraseña', registro ? 'Mínimo 8 caracteres. No uses la de tu correo.' : null,
      { type: 'password', autocomplete: registro ? 'new-password' : 'current-password', minlength: registro ? 8 : null, maxlength: 72 });

    const formulario = h('form', { onsubmit: async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(formulario));
      if (registro && !api.usuarioValido(api.normalizarUsuario(d.usuario))) {
        error.textContent = 'El usuario solo admite letras sin acento, números, punto, guion y guion bajo.';
        return;
      }
      enviar.disabled = true;
      error.textContent = '';
      try {
        const perfil = await (registro ? api.registrar(d) : api.entrar(d));
        await app.iniciar(perfil);
      } catch (x) {
        error.textContent = x.message;
        enviar.disabled = false;
      }
    } },
    usuario, contrasena,
    registro && [
      campo('nombre', 'Nombre para mostrar', 'Así te verá tu docente.', { maxlength: 60, autocomplete: 'name' }),
      campo('grupo', 'Grupo o matrícula (opcional)', null, { required: false, maxlength: 40 }),
      campo('codigo', 'Código de grupo', 'Te lo da tu docente.', { autocomplete: 'off' }),
      h('p', { class: 'nota' }, 'Privacidad: guardamos solo tu usuario, nombre para mostrar, grupo o matrícula y tu avance en el juego. Los ven tú y tu docente, y se usan únicamente para esta materia. No pedimos correo.'),
    ],
    error, enviar,
    h('p', { class: 'nota', style: 'margin-top:1rem' }, registro
      ? 'Anota tu usuario y contraseña: no hay recuperación por correo.'
      : '¿Olvidaste tu contraseña? Pide a tu docente que la restablezca.'));
    cuerpo.replaceChildren(formulario);
  }

  contenedor.append(h('div', { class: 'portal' },
    h('div', { class: 'portal-arte' }, h('h1', { style: 'margin:0' }, logo()), bodegon()),
    h('div', { class: 'hoja' }, pestanas, cuerpo)),
  h('p', { class: 'creditos' }, 'Construcción de Prefabricados (LIC303)'));
  mostrar('entrar');
}
