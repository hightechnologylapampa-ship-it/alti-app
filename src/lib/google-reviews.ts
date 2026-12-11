import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as manual from "@/data/googleReviews";
import { STORE } from "./config";

/**
 * Reseñas de Google Maps.
 * - Con NEXT_PUBLIC_GOOGLE_PLACE_ID + GOOGLE_PLACES_API_KEY: Places API (New), Place Details.
 *   (La API devuelve hasta 5 reseñas, las "más relevantes" según Google.)
 * - Sin esas variables: usa lo cargado a mano en src/data/googleReviews.ts.
 * - Si la API falla (ej. 429 por cuota o facturación): carga manual, cacheada sólo 15 min
 *   para reintentar pronto en vez de quedar "sin reseñas" por horas.
 * Una respuesta buena se cachea 6 h en el servidor: cada consulta con reseñas usa el SKU
 * "Place Details Enterprise + Atmosphere" de Google, que tiene un cupo gratis mensual chico.
 */

export interface GoogleReview {
  author: string;
  authorUrl: string | null;
  photoUrl: string | null;
  rating: number;
  text: string;
  /** ISO (si se conoce) para ordenar/mostrar fecha */
  publishTime: string | null;
  /** Texto relativo de Google, ej: "hace 2 semanas" */
  relativeTime: string | null;
}

export interface GoogleReviewsData {
  /** "fallback" = la API está configurada pero falló; se muestran los datos manuales. */
  source: "api" | "manual" | "fallback";
  rating: number;
  total: number;
  reviews: GoogleReview[];
  writeReviewUrl: string;
  mapsUrl: string;
}

const PLACE_ID = process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID ?? "";
const API_KEY = process.env.GOOGLE_PLACES_API_KEY ?? "";

function writeReviewUrl() {
  return PLACE_ID ? `https://search.google.com/local/writereview?placeid=${PLACE_ID}` : STORE.mapsUrl;
}

function fromManual(source: "manual" | "fallback" = "manual"): GoogleReviewsData {
  const list = manual.reviews
    .filter((r) => r.author?.trim() && r.rating >= 1 && r.rating <= 5)
    .map<GoogleReview>((r) => ({
      author: r.author.trim(),
      authorUrl: null,
      photoUrl: r.photoUrl ?? null,
      rating: r.rating,
      text: r.text?.trim() ?? "",
      publishTime: /^\d{4}-\d{2}-\d{2}/.test(r.date) ? `${r.date.slice(0, 10)}T12:00:00Z` : null,
      relativeTime: null,
    }))
    .sort((a, b) => (b.publishTime ?? "").localeCompare(a.publishTime ?? ""));
  const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
  return {
    source,
    rating: manual.googleSummary.rating || Math.round(avg * 10) / 10,
    total: manual.googleSummary.total || list.length,
    reviews: list,
    writeReviewUrl: writeReviewUrl(),
    mapsUrl: STORE.mapsUrl,
  };
}

interface PlacesReview {
  rating?: number;
  text?: { text?: string };
  originalText?: { text?: string };
  relativePublishTimeDescription?: string;
  publishTime?: string;
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
}
interface PlacesResponse {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: { writeAReviewUri?: string };
  reviews?: PlacesReview[];
}

export async function getGoogleReviews(): Promise<GoogleReviewsData> {
  "use cache";
  cacheTag("google-reviews");

  if (!PLACE_ID || !API_KEY) {
    cacheLife("hours");
    return fromManual();
  }

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(PLACE_ID)}?languageCode=es`, {
      headers: {
        "X-Goog-Api-Key": API_KEY,
        "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,googleMapsLinks,reviews",
      },
    });
    if (!res.ok) {
      // Google explica el motivo en el cuerpo (ej. RESOURCE_EXHAUSTED, facturación no habilitada).
      const body = (await res.text().catch(() => "")).slice(0, 500);
      throw new Error(`Places API ${res.status}: ${body}`);
    }
    const data = (await res.json()) as PlacesResponse;
    cacheLife({ stale: 300, revalidate: 6 * 3600, expire: 7 * 86400 });
    return {
      source: "api",
      rating: data.rating ?? 0,
      total: data.userRatingCount ?? 0,
      reviews: (data.reviews ?? []).map((r) => ({
        author: r.authorAttribution?.displayName ?? "Usuario de Google",
        authorUrl: r.authorAttribution?.uri ?? null,
        photoUrl: r.authorAttribution?.photoUri ?? null,
        rating: r.rating ?? 0,
        text: r.text?.text ?? r.originalText?.text ?? "",
        publishTime: r.publishTime ?? null,
        relativeTime: r.relativePublishTimeDescription ?? null,
      })),
      writeReviewUrl: data.googleMapsLinks?.writeAReviewUri ?? writeReviewUrl(),
      mapsUrl: data.googleMapsUri ?? STORE.mapsUrl,
    };
  } catch (e) {
    console.error("[google-reviews] fallback a carga manual:", e);
    // No guardar el fallo por horas: reintentar en 15 min.
    cacheLife({ stale: 60, revalidate: 900, expire: 3600 });
    return fromManual("fallback");
  }
}
