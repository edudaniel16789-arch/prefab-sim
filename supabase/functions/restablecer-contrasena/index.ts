// Edge Function: el docente restablece la contraseña de un alumno.
// La clave de servicio la inyecta Supabase como secreto; nunca sale de aquí
// y la contraseña nunca se registra ni se devuelve.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const responder = (estado: number, cuerpo: Record<string, unknown>) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return responder(405, { error: "Método no permitido." });

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: quien, error: errorSesion } = await admin.auth.getUser(token);
  if (errorSesion || !quien?.user) return responder(401, { error: "Sesión no válida." });

  const { data: docente } = await admin.from("profiles").select("role").eq("id", quien.user.id).maybeSingle();
  if (docente?.role !== "docente") return responder(403, { error: "Solo el docente puede hacer esto." });

  let cuerpo: { user_id?: unknown; password?: unknown };
  try {
    cuerpo = await req.json();
  } catch {
    return responder(400, { error: "Solicitud no válida." });
  }
  const { user_id, password } = cuerpo ?? {};
  if (typeof user_id !== "string" || typeof password !== "string" || password.length < 8 || password.length > 72) {
    return responder(400, { error: "La contraseña debe tener entre 8 y 72 caracteres." });
  }

  const { data: alumno } = await admin.from("profiles").select("role").eq("id", user_id).maybeSingle();
  if (alumno?.role !== "alumno") return responder(404, { error: "No se encontró al alumno." });

  const { error } = await admin.auth.admin.updateUserById(user_id, { password });
  if (error) return responder(500, { error: "No se pudo restablecer la contraseña." });
  return responder(200, { ok: true });
});
