// Única puerta hacia Supabase. Ninguna otra parte del juego conoce el backend.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';

const DOMINIO = '@prefabsim.invalid'; // Dominio reservado: jamás existirá un buzón real.
const CLAVE_SESION = 'prefabsim.sesion';
const CLAVE_PERFIL = 'prefabsim.v1.perfil';

export const configurado = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const cliente = configurado
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { storageKey: CLAVE_SESION, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  })
  : null;

export const normalizarUsuario = (u) => u.trim().toLowerCase();
export const usuarioValido = (u) => u.length >= 3 && u.length <= 30 && /^[a-z0-9]+([._-][a-z0-9]+)*$/.test(u);

// supabase-js usa el mismo error para una red caída (estado 0) y para fallas del servidor.
const sinRed = (e) => !navigator.onLine || (e?.name === 'AuthRetryableFetchError' && e.status !== 500)
  || /failed to fetch|networkerror|load failed|fetch failed/i.test(e?.message ?? '');

function falla(error, defecto) {
  const m = error?.message ?? '';
  let texto = defecto;
  if (sinRed(error)) texto = 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.';
  else if (/invalid login credentials/i.test(m)) texto = 'Usuario o contraseña incorrectos.';
  else if (/already registered|already exists/i.test(m)) texto = 'Ese nombre de usuario ya está ocupado. Elige otro.';
  else if (/CODIGO_GRUPO/.test(m)) texto = 'El código de grupo no es correcto. Pídelo a tu docente.';
  else if (/USUARIO_INVALIDO/.test(m)) texto = 'El usuario tiene caracteres no permitidos.';
  else if (error?.status === 429 || /rate limit|too many/i.test(m)) texto = 'Demasiados intentos seguidos. Espera unos minutos.';
  else if (/different from the old/i.test(m)) texto = 'La contraseña nueva debe ser distinta de la anterior.';
  else if (/password/i.test(m)) texto = 'La contraseña no es válida: usa al menos 8 caracteres.';
  return new Error(texto);
}

function perfilGuardado() {
  try { return JSON.parse(localStorage.getItem(CLAVE_PERFIL)); } catch { return null; }
}

async function cargarPerfil(uid) {
  const { data, error } = await cliente.from('profiles').select('*').eq('id', uid).maybeSingle();
  if (error) throw falla(error, 'No se pudo cargar tu perfil. Intenta de nuevo.');
  if (!data) { // la cuenta fue eliminada: no debe seguir abierta con el perfil en caché
    await salir();
    throw new Error('Esta cuenta ya no existe. Avisa a tu docente.');
  }
  cliente.rpc('marcar_acceso').then(() => {}, () => {});
  localStorage.setItem(CLAVE_PERFIL, JSON.stringify(data));
  return data;
}

/** Perfil de la sesión guardada, o null. Sin red usa el último perfil conocido. */
export async function recuperarSesion() {
  if (!cliente) return null;
  const guardado = localStorage.getItem(CLAVE_SESION) ? perfilGuardado() : null;
  if (guardado && !navigator.onLine) return guardado;
  try {
    const { data, error } = await cliente.auth.getSession();
    if (data?.session) return await cargarPerfil(data.session.user.id);
    return error && sinRed(error) ? guardado : null;
  } catch {
    return localStorage.getItem(CLAVE_SESION) ? guardado : null;
  }
}

export async function registrar({ usuario, contrasena, nombre, grupo, codigo }) {
  const { data, error } = await cliente.auth.signUp({
    email: normalizarUsuario(usuario) + DOMINIO,
    password: contrasena,
    options: { data: { display_name: nombre.trim(), group_label: grupo.trim(), codigo_grupo: codigo.trim() } },
  });
  if (error) throw falla(error, 'No se pudo crear la cuenta. Intenta de nuevo.');
  if (!data.session) throw new Error('La cuenta se creó, pero falta desactivar la confirmación de correo en Supabase.');
  return cargarPerfil(data.user.id);
}

export async function entrar({ usuario, contrasena }) {
  const { data, error } = await cliente.auth.signInWithPassword({
    email: normalizarUsuario(usuario) + DOMINIO, password: contrasena,
  });
  if (error) throw falla(error, 'No se pudo iniciar sesión. Intenta de nuevo.');
  return cargarPerfil(data.user.id);
}

export async function salir() {
  try { await cliente.auth.signOut({ scope: 'local' }); } catch { /* sin red: se cierra en este equipo */ }
  localStorage.removeItem(CLAVE_SESION);
  localStorage.removeItem(CLAVE_PERFIL);
}

export async function cambiarContrasena(nueva) {
  const { error } = await cliente.auth.updateUser({ password: nueva });
  if (error) throw falla(error, 'No se pudo cambiar la contraseña.');
}

/** Envía un intento. El UUID lo hace idempotente: reenviarlo no lo duplica. */
export async function enviarIntento(i) {
  const { data, error, status } = await cliente.rpc('registrar_intento', {
    p_id: i.id, p_level_id: i.level_id, p_score: i.score, p_duration_seconds: i.duration_seconds,
    p_breakdown: i.breakdown, p_content_version: i.content_version,
  });
  if (!error) return { estado: 'ok', fila: Array.isArray(data) ? data[0] : data };
  // Solo un dato inválido (clases 22 y 23 de Postgres) se descarta; todo lo demás se reintenta.
  const invalido = status >= 400 && status < 500 && /^(22|23)/.test(error.code ?? '');
  return { estado: invalido ? 'rechazado' : 'reintentar' };
}

export async function descargarProgreso(uid) {
  const { data, error } = await cliente.from('level_progress').select('*').eq('user_id', uid);
  return error ? null : data;
}

export async function versionMinima() {
  const { data } = await cliente.from('app_config').select('value').eq('key', 'version_minima').maybeSingle();
  return data?.value ?? null;
}

/** Niveles abiertos por el docente, o null si no se pudieron consultar. */
export async function liberaciones() {
  const { data, error } = await cliente.from('level_release').select('level_id,released,released_at');
  return error ? null : data;
}

/** Fichas de proveedor del usuario, o null sin red. */
export async function descargarFichas(uid) {
  const { data, error } = await cliente.from('supplier_cards').select('card_id,status').eq('user_id', uid);
  return error ? null : data;
}
export async function enviarFicha(uid, id, estado) {
  const { error } = await cliente.from('supplier_cards').upsert({ user_id: uid, card_id: id, status: estado }, { onConflict: 'user_id,card_id' });
  return !error;
}

// ── Panel docente ──
/** La base solo lo permite al rol docente y pone ella misma la fecha. */
export async function liberarNivel(nivelId, abierto) {
  const { data, error } = await cliente.from('level_release').update({ released: abierto }).eq('level_id', nivelId)
    .select('level_id,released,released_at');
  if (error || !data?.length) throw falla(error, 'No se pudo cambiar la liberación. Intenta de nuevo.');
  return data[0];
}

export async function panelAlumnos() {
  const { data, error } = await cliente.rpc('panel_alumnos');
  if (error) throw falla(error, 'No se pudo cargar la lista de alumnos.');
  return data;
}

/** { idAlumno: { verificadas, incompletas } } */
export async function panelFichas() {
  const { data, error } = await cliente.rpc('panel_fichas');
  if (error) throw falla(error, 'No se pudieron cargar las fichas de proveedor.');
  return data;
}

export async function erroresFrecuentes(nivelId, grupo) {
  const { data, error } = await cliente.rpc('errores_frecuentes', { p_level_id: nivelId, p_group: grupo || null });
  if (error) throw falla(error, 'No se pudieron cargar los errores frecuentes.');
  return data;
}

export async function restablecerContrasena(userId, nueva) {
  const { error } = await cliente.functions.invoke('restablecer-contrasena', { body: { user_id: userId, password: nueva } });
  if (!error) return;
  let detalle = null;
  try { detalle = await error.context.json(); } catch { /* sin respuesta del servidor */ }
  throw new Error(detalle?.error ?? 'No se pudo restablecer la contraseña. Revisa tu conexión.');
}
