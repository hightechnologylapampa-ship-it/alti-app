import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { serverClient } from "@/lib/supabase/server";

/**
 * Destino del ingreso con Google y del enlace del email (alternativa al código de 6 dígitos).
 * - Google (`via=google`): vuelve con `code` (PKCE) o con `error` si la persona canceló.
 * - `token_hash` + `type`: funciona en cualquier navegador (plantilla recomendada).
 * - `code` (PKCE): solo funciona en el mismo navegador donde se pidió el ingreso.
 * Si falla, vuelve a /ingresar sugiriendo usar el código.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = (searchParams.get("type") ?? "email") as EmailOtpType;
  const next = searchParams.get("next") ?? "/puntos";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/puntos";

  const fromGoogle = searchParams.get("via") === "google";
  const supabase = await serverClient();
  let ok = false;
  if (tokenHash) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }
  if (ok) return NextResponse.redirect(new URL(safeNext, origin));
  const back = new URL("/ingresar", origin);
  back.searchParams.set("next", safeNext);
  back.searchParams.set("error", fromGoogle ? "google" : "link");
  return NextResponse.redirect(back);
}
