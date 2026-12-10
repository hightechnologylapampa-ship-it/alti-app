import "server-only";
import { SPOTIFY_PLAYLIST_ID } from "./playlist";

/**
 * Cliente mínimo de la Spotify Web API (solo servidor).
 *
 * - Búsqueda: Client Credentials (no necesita que nadie inicie sesión en Spotify).
 * - Agregar a la playlist: token del dueño de la playlist, obtenido una sola vez con
 *   /api/spotify/auth y guardado en Vercel como SPOTIFY_PLAYLIST_OWNER_REFRESH_TOKEN.
 *
 * Usa los endpoints vigentes desde la migración de febrero 2026:
 * POST /playlists/{id}/items (antes /tracks) y búsqueda con limit máximo 10.
 */

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID ?? "";
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET ?? "";
const OWNER_REFRESH_TOKEN = process.env.SPOTIFY_PLAYLIST_OWNER_REFRESH_TOKEN ?? "";

export const SPOTIFY_SCOPES = "playlist-modify-public playlist-modify-private";

export const spotifyConfigured = () => !!(CLIENT_ID && CLIENT_SECRET);
export const spotifyCanAdd = () => spotifyConfigured() && !!OWNER_REFRESH_TOKEN && !!SPOTIFY_PLAYLIST_ID;
/** El flujo para generar el token del dueño queda apagado una vez cargado el token (salvo que se fuerce). */
export const spotifyAuthEnabled = () => spotifyConfigured() && (!OWNER_REFRESH_TOKEN || process.env.SPOTIFY_AUTH_ENABLED === "1");

export interface SpotifyTrackResult {
  id: string;
  titulo: string;
  artista: string;
  album: string;
  imagen: string | null;
  duracion_ms: number;
}

const basic = () => "Basic " + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64");

type Cached = { token: string; exp: number } | null;
let appToken: Cached = null;
let ownerToken: Cached = null;

async function tokenRequest(body: Record<string, string>) {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: basic(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Spotify token: ${json.error_description ?? json.error ?? res.status}`);
  return json as { access_token: string; expires_in: number; refresh_token?: string; scope?: string };
}

async function getAppToken() {
  if (appToken && appToken.exp > Date.now()) return appToken.token;
  const t = await tokenRequest({ grant_type: "client_credentials" });
  appToken = { token: t.access_token, exp: Date.now() + (t.expires_in - 60) * 1000 };
  return appToken.token;
}

async function getOwnerToken() {
  if (ownerToken && ownerToken.exp > Date.now()) return ownerToken.token;
  const t = await tokenRequest({ grant_type: "refresh_token", refresh_token: OWNER_REFRESH_TOKEN });
  ownerToken = { token: t.access_token, exp: Date.now() + (t.expires_in - 60) * 1000 };
  return ownerToken.token;
}

/** Intercambia el `code` del OAuth por tokens (solo para /api/spotify/callback). */
export async function exchangeCode(code: string, redirectUri: string) {
  return tokenRequest({ grant_type: "authorization_code", code, redirect_uri: redirectUri });
}

export async function spotifyMe(accessToken: string) {
  const res = await fetch("https://api.spotify.com/v1/me", { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store" });
  if (!res.ok) return null;
  return (await res.json()) as { id: string; display_name: string | null };
}

export async function playlistOwner(accessToken: string) {
  if (!SPOTIFY_PLAYLIST_ID) return null;
  const res = await fetch(`https://api.spotify.com/v1/playlists/${SPOTIFY_PLAYLIST_ID}?fields=name,owner(id,display_name),collaborative`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as { name: string; collaborative: boolean; owner: { id: string; display_name: string | null } };
}

interface RawTrack {
  id: string;
  name: string;
  duration_ms: number;
  artists: { name: string }[];
  album: { name: string; images: { url: string; width: number | null }[] };
}

const toResult = (t: RawTrack): SpotifyTrackResult => {
  const imgs = [...(t.album?.images ?? [])].sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
  return {
    id: t.id,
    titulo: t.name,
    artista: t.artists.map((a) => a.name).join(", "),
    album: t.album?.name ?? "",
    imagen: (imgs.find((i) => (i.width ?? 0) >= 64) ?? imgs[0])?.url ?? null,
    duracion_ms: t.duration_ms,
  };
};

/** Error de la Web API con el estado HTTP y el motivo que da Spotify (ej. falta de Premium, cuota agotada). */
export class SpotifyApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
    public retryAfter: number,
  ) {
    super(`Spotify ${status}: ${detail}`);
  }
}

/** Si Spotify rechaza la búsqueda (403 sin Premium, 429 por cuota), dejamos de pegarle un rato. */
let searchBlockedUntil = 0;

export async function searchTracks(q: string): Promise<SpotifyTrackResult[]> {
  if (searchBlockedUntil > Date.now()) throw new SpotifyApiError(503, "búsqueda pausada tras un rechazo reciente de Spotify", 0);
  const token = await getAppToken();
  const url = new URL("https://api.spotify.com/v1/search");
  url.search = new URLSearchParams({ q, type: "track", limit: "10", market: "AR" }).toString();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (res.status === 401) appToken = null;
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let detail = text.slice(0, 300);
    try {
      const j = JSON.parse(text) as { error?: { message?: string; reason?: string }; message?: string; reason?: string };
      detail = [j.error?.message ?? j.message, j.error?.reason ?? j.reason].filter(Boolean).join(" · ") || detail;
    } catch {}
    const retryAfter = Number(res.headers.get("retry-after")) || 0;
    if (res.status === 403) searchBlockedUntil = Date.now() + 10 * 60_000;
    if (res.status === 429) searchBlockedUntil = Date.now() + Math.min(Math.max(retryAfter, 30), 3600) * 1000;
    throw new SpotifyApiError(res.status, detail || res.statusText, retryAfter);
  }
  const json = (await res.json()) as { tracks?: { items: (RawTrack | null)[] } };
  return (json.tracks?.items ?? []).filter((t): t is RawTrack => !!t?.id).map(toResult);
}

/** Datos del tema validados contra Spotify con el token de la app (para no confiar en lo que manda el cliente). */
export async function getTrack(id: string): Promise<SpotifyTrackResult | null> {
  const token = await getAppToken();
  const res = await fetch(`https://api.spotify.com/v1/tracks/${id}?market=AR`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!res.ok) return null;
  return toResult((await res.json()) as RawTrack);
}

export async function addToPlaylist(trackId: string) {
  if (!SPOTIFY_PLAYLIST_ID) throw new Error("Falta NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID");
  const token = await getOwnerToken();
  const res = await fetch(`https://api.spotify.com/v1/playlists/${SPOTIFY_PLAYLIST_ID}/items`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ uris: [`spotify:track:${trackId}`] }),
    cache: "no-store",
  });
  if (res.status === 401) ownerToken = null;
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(`Spotify add ${res.status}: ${json?.error?.message ?? ""}`);
  }
}

export const isSpotifyId = (id: unknown): id is string => typeof id === "string" && /^[A-Za-z0-9]{22}$/.test(id);
