import "server-only";
import { serverClient } from "./supabase/server";
import { isDemo } from "./supabase/env";
import type { LedgerEntry, Profile } from "./types";
import type { MiInsignia, MiSello } from "./pasaporte";

/** Usuario actual + perfil. Lee cookies: llamar sólo dentro de <Suspense>. */
export async function getCurrentProfile(): Promise<Profile | null> {
  if (isDemo) return null;
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id,display_name,kind,city,role,points,lifetime_points,pulso_validados")
    .eq("id", user.id)
    .single();
  return (data as Profile) ?? null;
}

export async function getMyLedger(userId: string): Promise<LedgerEntry[]> {
  if (isDemo) return [];
  const supabase = await serverClient();
  const { data } = await supabase
    .from("points_ledger")
    .select("id,delta,reason,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);
  return (data as LedgerEntry[]) ?? [];
}

/** Compras propias aún sin reseña => habilitan "reseña verificada". */
export async function getReviewablePurchases(userId: string): Promise<{ code: string; claimed_at: string }[]> {
  if (isDemo) return [];
  const supabase = await serverClient();
  const { data: purchases } = await supabase
    .from("purchase_codes")
    .select("code,claimed_at")
    .eq("claimed_by", userId)
    .order("claimed_at", { ascending: false })
    .limit(10);
  if (!purchases?.length) return [];
  const { data: reviewed } = await supabase
    .from("reviews")
    .select("purchase_code")
    .in("purchase_code", purchases.map((p) => p.code));
  const done = new Set((reviewed ?? []).map((r) => r.purchase_code));
  return purchases.filter((p) => !done.has(p.code)) as { code: string; claimed_at: string }[];
}

export async function getMyRedemptions(userId: string) {
  if (isDemo) return [];
  const supabase = await serverClient();
  const { data } = await supabase
    .from("redemptions")
    .select("code,status,created_at,reward:rewards(title)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(10);
  return (data as unknown as { code: string; status: string; created_at: string; reward: { title: string } | null }[]) ?? [];
}

/** Mis sellos y mis insignias del Pasaporte de Viajero. */
export async function getMyPasaporte(userId: string): Promise<{ sellos: MiSello[]; insignias: MiInsignia[] }> {
  if (isDemo) return { sellos: [], insignias: [] };
  const supabase = await serverClient();
  const [sellos, insignias] = await Promise.all([
    supabase.from("pasaporte_checkins").select("id,origen,destino,km,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(30),
    supabase.from("pasaporte_insignias").select("insignia,obtenida_at").eq("user_id", userId),
  ]);
  return { sellos: (sellos.data as MiSello[]) ?? [], insignias: (insignias.data as MiInsignia[]) ?? [] };
}
