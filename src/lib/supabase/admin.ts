import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

/**
 * Cliente con la clave service_role: SALTEA las reglas de seguridad (RLS).
 * Sólo para tareas internas del servidor (ej. leer a qué celulares avisar).
 * Nunca lo uses con datos que mande el usuario sin validar, ni lo importes en el cliente.
 * Devuelve null si SUPABASE_SERVICE_ROLE_KEY no está configurada.
 */
export function adminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) return null;
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
