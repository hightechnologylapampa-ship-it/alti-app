import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "./supabase/public";
import { isDemo } from "./supabase/env";
import * as demo from "./demo-data";
import type { Aliado, News, Poi, Post, Review, ReviewStats, Reward, RouteAlert } from "./types";
import type { TriviaRankRow } from "./trivia";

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
  cacheLife("hours");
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
    .select("id,kind,tramo,note,confirmations,denials,created_at,expires_at,author:profiles(display_name,kind,pulso_validados)")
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
