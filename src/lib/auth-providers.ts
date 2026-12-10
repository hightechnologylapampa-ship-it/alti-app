import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isDemo } from "./supabase/env";

/**
 * ¿Está activado "Continuar con Google" en Supabase (Auth → Providers → Google)?
 * Se consulta el endpoint público /auth/v1/settings, así el botón aparece solo
 * cuando el proveedor está configurado (si no, Google devolvería un error feo).
 */
export async function isGoogleLoginEnabled(): Promise<boolean> {
  "use cache";
  cacheLife("minutes");
  cacheTag("auth-providers");
  if (isDemo) return true; // en demo se muestra el botón para ver el diseño
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_ANON_KEY } });
    if (!res.ok) return false;
    const data = (await res.json()) as { external?: Record<string, boolean> };
    return data.external?.google === true;
  } catch {
    return false;
  }
}
