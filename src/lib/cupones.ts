import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import QRCode from "qrcode";
import { SITE_URL } from "./config";

/** Reglas del cupón (deben coincidir con supabase/migrations/0012_cupones.sql). */
export const CUPON_COSTO = 100;
export const CUPON_DESCUENTO = 10;
export const CUPON_HORAS = 24;

export interface Cupon {
  code: string;
  discount_pct: number;
  points_cost: number;
  used: boolean;
  used_at: string | null;
  expires_at: string;
  created_at: string;
}

/** Datos que ve el staff al escanear (RPC ver_cupon). */
export interface CuponStaff extends Cupon {
  display_name: string;
  user_points: number;
}

/**
 * Clave para firmar los QR. Configurar CUPONES_SECRET (cadena larga al azar) en Vercel.
 * Si falta, usa la service_role de Supabase, que también es secreta y vive sólo en el servidor.
 */
function secret(): string | null {
  return process.env.CUPONES_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || null;
}

function sign(code: string, key: string) {
  return createHmac("sha256", key).update(`alti-cupon:${code}`).digest("base64url").slice(0, 22);
}

/** "CODIGO.FIRMA": lo que viaja dentro del QR. Null si no hay clave configurada. */
export function tokenCupon(code: string): string | null {
  const key = secret();
  return key ? `${code}.${sign(code, key)}` : null;
}

/** Verifica la firma del token y devuelve el código, o null si es falso o está alterado. */
export function verificarToken(token: string | null | undefined): string | null {
  const key = secret();
  if (!key || !token) return null;
  const m = /^([0-9A-F]{16})\.([A-Za-z0-9_-]{22})$/.exec(token.trim());
  if (!m) return null;
  const esperado = Buffer.from(sign(m[1], key));
  const recibido = Buffer.from(m[2]);
  return esperado.length === recibido.length && timingSafeEqual(esperado, recibido) ? m[1] : null;
}

export function urlValidacion(token: string) {
  return `${SITE_URL}/api/cupones/validar?code=${encodeURIComponent(token)}`;
}

/** QR en SVG con la URL de validación (la abre el staff con la cámara del celular). */
export async function qrCupon(token: string): Promise<string> {
  return QRCode.toString(urlValidacion(token), { type: "svg", margin: 1, width: 240, errorCorrectionLevel: "M" });
}

export function estadoCupon(c: Pick<Cupon, "used" | "expires_at">): "usado" | "vencido" | "vigente" {
  if (c.used) return "usado";
  return new Date(c.expires_at).getTime() < Date.now() ? "vencido" : "vigente";
}
