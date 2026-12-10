/**
 * Playlist de la 152 y Tips de Viajeros (espejo de 0007_playlist_tips.sql).
 */

/**
 * Playlist de Spotify que suena en el local.
 * NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID (en Vercel) es el ID de la playlist: los temas que
 * se buscan desde la app se agregan ahí con la cuenta del dueño (ver src/lib/spotify.ts).
 * NEXT_PUBLIC_SPOTIFY_PLAYLIST_URL sigue funcionando como alternativa (se saca el ID del link).
 */
const URL_ENV = process.env.NEXT_PUBLIC_SPOTIFY_PLAYLIST_URL ?? "";

/** ID de la playlist (para el reproductor embebido, que no requiere login). */
export const SPOTIFY_PLAYLIST_ID =
  process.env.NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID || URL_ENV.match(/playlist[/:]([A-Za-z0-9]{22})/)?.[1] || null;

export const SPOTIFY_PLAYLIST_URL = URL_ENV || (SPOTIFY_PLAYLIST_ID ? `https://open.spotify.com/playlist/${SPOTIFY_PLAYLIST_ID}` : "");

export const TEMAS_POR_SEMANA = 2;
export const PUNTOS_TEMA = 5;
export const PUNTOS_TIP = 5;

/** Acepta un link de tema de Spotify (open.spotify.com/track/ID, spotify:track:ID) y devuelve el ID. */
export function spotifyTrackId(input: string): string | null {
  return input.match(/track[/:]([A-Za-z0-9]{22})/)?.[1] ?? null;
}

export const spotifyTrackUrl = (id: string) => `https://open.spotify.com/track/${id}`;
export const spotifySearchUrl = (q: string) => `https://open.spotify.com/search/${encodeURIComponent(q)}`;

export interface PlaylistTrack {
  id: number;
  titulo: string;
  artista: string;
  spotify_track_id: string | null;
  created_at: string;
  display_name: string;
  kind: "local" | "viajero";
  votos: number;
}

// ---------------- Tips de Viajeros ----------------

export type TipCategoria = "comida" | "banos" | "almacen" | "combustible" | "descanso";

export const TIP_CATEGORIAS: { id: TipCategoria; emoji: string; nombre: string; ejemplo: string }[] = [
  { id: "comida", emoji: "🍽️", nombre: "Comida", ejemplo: "Ej: Parrilla El Tropero, frente a la terminal" },
  { id: "banos", emoji: "🚻", nombre: "Baños", ejemplo: "Ej: YPF de la entrada a Santa Rosa" },
  { id: "almacen", emoji: "🧉", nombre: "Almacén", ejemplo: "Ej: Panadería de la avenida, facturas para el mate" },
  { id: "combustible", emoji: "⛽", nombre: "Combustible", ejemplo: "Ej: Axion de Gral. Acha, Ruta 152" },
  { id: "descanso", emoji: "😴", nombre: "Descanso", ejemplo: "Ej: Área de descanso km 40, con sombra" },
];

export const TIP_CATEGORIA = Object.fromEntries(TIP_CATEGORIAS.map((c) => [c.id, c])) as Record<TipCategoria, (typeof TIP_CATEGORIAS)[number]>;

export const TIP_MAX = 200;

export interface RouteTip {
  id: number;
  categoria: TipCategoria;
  lugar: string;
  texto: string;
  estrellas: number;
  created_at: string;
  display_name: string;
  kind: "local" | "viajero";
  utiles: number;
  lugar_promedio: number;
  lugar_tips: number;
}

/** Agrupa los tips por lugar (misma categoría + mismo nombre), manteniendo el orden por promedio. */
export function agruparPorLugar(tips: RouteTip[]) {
  const map = new Map<string, { key: string; categoria: TipCategoria; lugar: string; promedio: number; total: number; tips: RouteTip[] }>();
  for (const t of tips) {
    const key = `${t.categoria}:${t.lugar.trim().toLowerCase()}`;
    const g = map.get(key);
    if (g) g.tips.push(t);
    else map.set(key, { key, categoria: t.categoria, lugar: t.lugar.trim(), promedio: Number(t.lugar_promedio), total: t.lugar_tips, tips: [t] });
  }
  return [...map.values()];
}
