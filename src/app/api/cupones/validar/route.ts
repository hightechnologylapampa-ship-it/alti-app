import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";
import { isDemo } from "@/lib/supabase/env";
import { estadoCupon, verificarToken, type CuponStaff } from "@/lib/cupones";

/**
 * Destino del QR del cupón: /api/cupones/validar?code=CODIGO.FIRMA
 *
 * GET  → el staff lo abre con la cámara del celular. Lo mandamos a /mostrador/cupon,
 *        que muestra los datos y un botón "Confirmar canje". (Un GET nunca canjea: así
 *        la vista previa de la cámara o de WhatsApp no gasta el cupón sin querer.)
 *        Con `Accept: application/json` devuelve el estado del cupón en JSON.
 * POST → canjea (sólo staff logueado): descuenta los puntos y marca el cupón como usado.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("code") ?? "";
  if (!(request.headers.get("accept") ?? "").includes("application/json")) {
    const url = new URL("/mostrador/cupon", request.url);
    url.searchParams.set("code", token);
    return NextResponse.redirect(url, 303);
  }
  const auth = await staffOrError(token);
  if ("error" in auth) return auth.error;
  const { data, error } = await auth.supabase.rpc("ver_cupon", { p_code: auth.code });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  const c = (data as CuponStaff[] | null)?.[0];
  if (!c) return NextResponse.json({ ok: false, error: "Cupón inexistente" }, { status: 404 });
  return NextResponse.json({ ok: true, estado: estadoCupon(c), cupon: c }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("code") ?? "";
  const auth = await staffOrError(token);
  if ("error" in auth) return auth.error;
  const { data, error } = await auth.supabase.rpc("canjear_cupon", { p_code: auth.code });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 409 });
  return NextResponse.json({ ok: true, discount_pct: data as number }, { headers: { "Cache-Control": "no-store" } });
}

async function staffOrError(token: string) {
  if (isDemo) return { error: NextResponse.json({ ok: false, error: "Modo demo" }, { status: 503 }) };
  const code = verificarToken(token);
  if (!code) return { error: NextResponse.json({ ok: false, error: "QR inválido o adulterado" }, { status: 400 }) };
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ ok: false, error: "Ingresá con tu cuenta de staff" }, { status: 401 }) };
  return { supabase, code };
}
