import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "./supabase/public";
import { isDemo } from "./supabase/env";
import * as demo from "./demo-data";
import type { Aliado, AppReview, AppReviewStats, News, Poi, Post, PromoBanner, Review, ReviewStats, Reward, RouteAlert } from "./types";
import type { TriviaRankRow } from "./trivia";
import { RANKING_RPC, type RankingPeriodo, type RankingRow } from "./ranking";
import type { PlaylistTrack, RouteTip } from "./playlist";
import { mesActual, type KmMes, type MuroEntry, type RutaMes } from "./pasaporte";
import type { Postal, Pregunta, VisitasMes } from "./rincon";
import type { Evento, ProdeFila, ProdeResumen } from "./eventos";

/**
 * Capa de datos PÚBLICOS. Todo se cachea en el servidor ("use cache") con
 * etiquetas, así la home del viajero sale del caché en milisegundos y las
 * Server Actions invalidan sólo lo que cambió (updateTag).
 */

export async function getNews(limit = 20): Promise<News[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("news");
  if (isDemo) return demo.demoNews.slice(0, limit);
  const { data } = await publicClient()
    .from("news")
    .select("id,kind,title,body,image_url,highlight,members_only,published_at,aliado:comercios_aliados(id,nombre)")
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data as unknown as News[]) ?? [];
}

/** Banners promocionales de Inicio vigentes hoy: hasta 2, el de más prioridad primero. */
export async function getPromoBanners(): Promise<PromoBanner[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("promo");
  if (isDemo) return demo.demoPromoBanners;
  // La policy de RLS ya filtra activo, días y desde/hasta (hora de Argentina).
  // "*": sigue andando aunque todavía no se haya corrido 0016 (duracion_seg, color, prioridad).
  const { data } = await publicClient()
    .from("promo_banner")
    .select("*")
    .eq("activo", true)
    .order("created_at", { ascending: false })
    .limit(10);
  return ((data as PromoBanner[] | null) ?? [])
    .sort((x, y) => (y.prioridad ?? 0) - (x.prioridad ?? 0))
    .slice(0, 2);
}

export async function getReviews(limit = 20): Promise<Review[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("reviews");
  if (isDemo) return demo.demoReviews.slice(0, limit);
  const { data } = await publicClient()
    .from("reviews")
    .select("id,rating_service,rating_product,comment,created_at,author:profiles(display_name,kind)")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as unknown as Review[]) ?? [];
}

export async function getReviewStats(): Promise<ReviewStats> {
  "use cache";
  cacheLife("minutes");
  cacheTag("reviews");
  if (isDemo) return demo.demoStats;
  const { data } = await publicClient().from("review_stats").select("*").single();
  return (data as ReviewStats) ?? { total: 0, avg_service: null, avg_product: null };
}

/** Reseñas de la app (página /opiniones): más recientes primero. */
export async function getAppReviews(limit = 50): Promise<AppReview[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("app-reviews");
  if (isDemo) return demo.demoAppReviews.slice(0, limit);
  const { data } = await publicClient()
    .from("app_reviews")
    .select("id,rating,comment,created_at,updated_at,author:profiles(display_name,kind)")
    .eq("hidden", false)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as unknown as AppReview[]) ?? [];
}

export async function getAppReviewStats(): Promise<AppReviewStats> {
  "use cache";
  cacheLife("minutes");
  cacheTag("app-reviews");
  if (isDemo) {
    const r = demo.demoAppReviews;
    return { total: r.length, promedio: r.length ? Math.round((r.reduce((a, b) => a + b.rating, 0) / r.length) * 10) / 10 : null };
  }
  const { data } = await publicClient().from("app_review_stats").select("*").single();
  return (data as AppReviewStats) ?? { total: 0, promedio: null };
}

export async function getPosts(limit = 30): Promise<Post[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("posts");
  if (isDemo) return demo.demoPosts.slice(0, limit);
  const { data } = await publicClient()
    .from("posts")
    .select("id,kind,body,likes,created_at,author:profiles(display_name,kind,lifetime_points)")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as unknown as Post[]) ?? [];
}

export async function getRewards(): Promise<Reward[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("rewards");
  if (isDemo) return demo.demoRewards;
  const { data } = await publicClient()
    .from("rewards")
    .select("id,title,description,cost,stock,aliado:comercios_aliados(id,nombre)")
    .eq("active", true)
    .order("cost");
  return (data as unknown as Reward[]) ?? [];
}

export async function getPois(): Promise<Poi[]> {
  "use cache";
  cacheLife("days");
  cacheTag("pois");
  if (isDemo) return demo.demoPois;
  const { data } = await publicClient()
    .from("pois")
    .select("id,name,category,description,lat,lng,phone")
    .order("sort");
  return (data as Poi[]) ?? [];
}

export async function getAliados(): Promise<Aliado[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("aliados");
  if (isDemo) return demo.demoAliados;
  const { data } = await publicClient()
    .from("comercios_aliados")
    .select("id,nombre,rubro,logo_url,descripcion,whatsapp,horarios,link,direccion,lat,lng,destacado_mapa")
    .eq("activo", true)
    .order("destacado_mapa", { ascending: false })
    .order("orden");
  return (data as Aliado[]) ?? [];
}

/** Pulso de la Ruta: sólo alertas vigentes, las más confirmadas primero. */
export async function getRouteAlerts(): Promise<RouteAlert[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("pulso");
  if (isDemo) return demo.demoRouteAlerts();
  const { data } = await publicClient()
    .from("route_alerts")
    // "*": sigue andando aunque todavía no se haya corrido 0009_estado_ruta.sql (km)
    .select("*,author:profiles(display_name,kind,pulso_validados)")
    .gt("expires_at", new Date().toISOString())
    .order("confirmations", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(30);
  return (data as unknown as RouteAlert[]) ?? [];
}

/** Trivia Rutera: podio de la semana (0 = actual, 1 = la anterior). */
export async function getTriviaRanking(weekOffset = 0, limit = 5): Promise<TriviaRankRow[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("trivia");
  if (isDemo) return weekOffset === 0 ? demo.demoTriviaRanking.slice(0, limit) : [];
  const { data } = await publicClient().rpc("trivia_ranking", { p_week_offset: weekOffset, p_limit: limit });
  return ((data as TriviaRankRow[]) ?? []).filter((r) => r.pos <= limit);
}

/** Ranking de Alti Puntos (público, sin la fila propia: esa sale de getMyRanking). */
export async function getRanking(periodo: RankingPeriodo, limit = 10): Promise<RankingRow[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("ranking");
  if (isDemo) return (periodo === "semana" ? demo.demoRankingSemana : demo.demoRankingTotal).slice(0, limit);
  const { data } = await publicClient().rpc(RANKING_RPC[periodo], { p_limit: limit });
  return ((data as RankingRow[]) ?? []).filter((r) => r.pos <= limit);
}

// ---------------- Pasaporte de Viajero ----------------

/** Contador comunitario: km de todos los viajeros que pasaron por Alti este mes. */
export async function getKmMes(): Promise<KmMes> {
  "use cache";
  cacheLife("minutes");
  cacheTag("pasaporte");
  if (isDemo) return { ...demo.demoKmMes, mes: mesActual() };
  const { data } = await publicClient().rpc("pasaporte_km_mes", { p_offset: 0 });
  const row = (data as KmMes[] | null)?.[0];
  return { mes: mesActual(), km: Number(row?.km ?? 0), checkins: row?.checkins ?? 0, viajeros: row?.viajeros ?? 0 };
}

/** Muro de Destinos: últimos sellos (público, sin login). */
export async function getMuro(limit = 20): Promise<MuroEntry[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("pasaporte");
  if (isDemo) return demo.demoMuro().slice(0, limit);
  const { data } = await publicClient().rpc("pasaporte_muro", { p_limit: limit });
  return (data as MuroEntry[]) ?? [];
}

/** Rutas del mes agrupadas (para el mapa). */
export async function getRutasMes(): Promise<RutaMes[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("pasaporte");
  if (isDemo) return demo.demoRutasMes;
  const { data } = await publicClient().rpc("pasaporte_rutas_mes", { p_offset: 0 });
  return (data as RutaMes[]) ?? [];
}

// ---------------- Playlist de la 152 ----------------

/** Temas con los votos de la semana (0 = actual, 1 = la anterior). El podio son los 3 primeros. */
export async function getPlaylistSemana(weekOffset = 0): Promise<PlaylistTrack[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("playlist");
  if (isDemo) return weekOffset === 0 ? demo.demoPlaylist() : [];
  const { data } = await publicClient().rpc("playlist_semana", { p_week_offset: weekOffset, p_limit: 40 });
  return (data as PlaylistTrack[]) ?? [];
}

// ---------------- Tips de Viajeros ----------------

/** Tips visibles, ordenados por calificación promedio del lugar. */
export async function getRouteTips(): Promise<RouteTip[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("tips");
  if (isDemo) return demo.demoTips();
  const { data } = await publicClient().rpc("route_tips_publicos", { p_limit: 120 });
  return (data as RouteTip[]) ?? [];
}

// ---------------- Rincón del Mate ----------------

/** Libro de visitas: postales visibles, de la más nueva a la más vieja. */
export async function getPostales(limit = 40): Promise<Postal[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("rincon");
  if (isDemo) return demo.demoPostales().slice(0, limit);
  const { data } = await publicClient().rpc("rincon_postales", { p_limit: limit });
  return (data as Postal[]) ?? [];
}

/** Contador del Inicio: postales del mes en curso. */
export async function getVisitasMes(): Promise<VisitasMes> {
  "use cache";
  cacheLife("minutes");
  cacheTag("rincon");
  if (isDemo) {
    const p = demo.demoPostales();
    return { mes: mesActual(), visitas: 37, viajeros: 31, fotos: p.slice(0, 3).map((x) => x.foto_url) };
  }
  const { data } = await publicClient().rpc("rincon_visitas_mes");
  const row = (data as Omit<VisitasMes, "mes">[] | null)?.[0];
  return { mes: mesActual(), visitas: row?.visitas ?? 0, viajeros: row?.viajeros ?? 0, fotos: row?.fotos ?? [] };
}

/** Red de auxilio: activas (false) o archivo (true), con sus respuestas. */
export async function getAuxilio(archivo = false): Promise<Pregunta[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("auxilio");
  if (isDemo) return demo.demoAuxilio().filter((q) => q.resuelta === archivo);
  const { data } = await publicClient().rpc("auxilio_listado", { p_archivo: archivo, p_limit: archivo ? 20 : 40 });
  return (data as Pregunta[]) ?? [];
}

// ---------------- Eventos en vivo + Prode ----------------

/** Eventos activos ya publicados y de los últimos 3 días (el de Inicio se filtra por horario en el cliente). */
export async function getEventos(): Promise<Evento[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("eventos");
  if (isDemo) return demo.demoEventos;
  const desde = new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString();
  const { data } = await publicClient()
    .from("eventos")
    .select("id,titulo,subtitulo,emoji,local,visitante,empieza,visible_desde,visible_hasta,link_url,link_texto,color,prode,goles_local,goles_visitante,estado_texto,finalizado")
    .eq("activo", true)
    .gt("visible_hasta", desde)
    .order("empieza", { ascending: true })
    .limit(10);
  return (data as Evento[] | null) ?? [];
}

/** Predicciones de la comunidad para un evento (sin la marca "is_me": eso sale de getMiPrediccion). */
export async function getProdeTabla(eventoId: number, limit = 50): Promise<ProdeFila[]> {
  "use cache";
  cacheLife("seconds");
  cacheTag("eventos");
  if (isDemo) return demo.demoProdeTabla;
  const { data } = await publicClient().rpc("prode_tabla", { p_evento: eventoId, p_limit: limit });
  return (data as ProdeFila[] | null) ?? [];
}

export async function getProdeResumen(eventoId: number): Promise<ProdeResumen> {
  "use cache";
  cacheLife("seconds");
  cacheTag("eventos");
  if (isDemo) return { total: 3, gana_local: 2, empate: 0, gana_visitante: 1 };
  const { data } = await publicClient().rpc("prode_resumen", { p_evento: eventoId });
  const r = (data as ProdeResumen[] | null)?.[0];
  return r ?? { total: 0, gana_local: 0, empate: 0, gana_visitante: 0 };
}
