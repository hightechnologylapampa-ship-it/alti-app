import "server-only";
import { serverClient } from "./supabase/server";
import { isDemo } from "./supabase/env";
import type { AppReview, LedgerEntry, Profile } from "./types";
import type { MiInsignia, MiSello } from "./pasaporte";
import type { Cupon } from "./cupones";
import { RANKING_RPC, type RankingPeriodo, type RankingRow } from "./ranking";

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
    .select("*") // "*": sigue andando aunque falte una columna nueva (ej. is_local)
    .eq("id", user.id)
    .single();
  return (data as Profile) ?? null;
}

/** La reseña de la app del usuario actual (para editarla), o null. */
export async function getMyAppReview(userId: string): Promise<Pick<AppReview, "rating" | "comment" | "created_at" | "updated_at"> | null> {
  if (isDemo) return null;
  const supabase = await serverClient();
  const { data } = await supabase
    .from("app_reviews")
    .select("rating,comment,created_at,updated_at")
    .eq("user_id", userId)
    .maybeSingle();
  return data ?? null;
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

/** Temas que voté esta semana y temas que sumé esta semana (Playlist de la 152). */
export async function getMyPlaylist(userId: string): Promise<{ votados: number[]; mios: number[]; sumadosSemana: number }> {
  if (isDemo) return { votados: [], mios: [], sumadosSemana: 0 };
  const supabase = await serverClient();
  const { data: semana } = await supabase.rpc("playlist_week", { p_offset: 0 });
  const [votos, mios] = await Promise.all([
    supabase.from("playlist_votes").select("track_id").eq("user_id", userId).eq("semana", semana as string),
    supabase.from("playlist_tracks").select("id,semana").eq("user_id", userId),
  ]);
  const misTemas = (mios.data as { id: number; semana: string }[]) ?? [];
  return {
    votados: ((votos.data as { track_id: number }[]) ?? []).map((v) => v.track_id),
    mios: misTemas.map((t) => t.id),
    sumadosSemana: misTemas.filter((t) => t.semana === semana).length,
  };
}

/** Tips que marqué como útiles y tips propios. */
export async function getMyTips(userId: string): Promise<{ utiles: number[]; mios: number[] }> {
  if (isDemo) return { utiles: [], mios: [] };
  const supabase = await serverClient();
  const [utiles, mios] = await Promise.all([
    supabase.from("route_tip_utiles").select("tip_id").eq("user_id", userId),
    supabase.from("route_tips").select("id").eq("user_id", userId),
  ]);
  return {
    utiles: ((utiles.data as { tip_id: number }[]) ?? []).map((u) => u.tip_id),
    mios: ((mios.data as { id: number }[]) ?? []).map((t) => t.id),
  };
}

/** Último cupón de descuento del usuario (vigente, usado o vencido). */
export async function getMyCupon(userId: string): Promise<Cupon | null> {
  if (isDemo) return null;
  const supabase = await serverClient();
  const { data } = await supabase
    .from("cupones")
    .select("code,discount_pct,points_cost,used,used_at,expires_at,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data as Cupon) ?? null;
}

/** Mi puesto en el ranking de Alti Puntos (null sin sesión o sin puntos en el período). */
export async function getMyRanking(periodo: RankingPeriodo): Promise<RankingRow | null> {
  if (isDemo) return null;
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.rpc(RANKING_RPC[periodo], { p_limit: 1 });
  return ((data as RankingRow[]) ?? []).find((r) => r.is_me) ?? null;
}

/** Mi predicción del prode para un evento, o null. */
export async function getMiPrediccion(eventoId: number): Promise<import("./eventos").MiPrediccion | null> {
  if (isDemo) return null;
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("prode_predicciones")
    .select("goles_local,goles_visitante,puntos")
    .eq("evento_id", eventoId)
    .eq("user_id", user.id)
    .maybeSingle();
  return data ?? null;
}
