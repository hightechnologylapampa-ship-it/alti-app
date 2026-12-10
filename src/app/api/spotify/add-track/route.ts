import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";
import { isDemo } from "@/lib/supabase/env";
import { addToPlaylist, getTrack, isSpotifyId, spotifyCanAdd } from "@/lib/spotify";

/**
 * POST /api/spotify/add-track  { trackId, titulo?, artista? }
 * 1) Registra el tema en Supabase (playlist_add_track: límite de 2 por semana, puntos, duplicados).
 * 2) Si es nuevo, lo agrega a la playlist de Spotify con la cuenta del dueño.
 */
export async function POST(request: NextRequest) {
  if (isDemo) return NextResponse.json({ ok: false, message: "Modo demo: conectá Supabase para sumar temas." }, { status: 503 });

  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ ok: false, message: "Ingresá para sumar tu tema" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { trackId?: unknown; titulo?: unknown; artista?: unknown };
  if (!isSpotifyId(body.trackId)) return NextResponse.json({ ok: false, message: "Elegí un tema de la búsqueda" }, { status: 400 });
  const trackId = body.trackId;

  // Validamos título y artista contra Spotify; si no responde, usamos lo que vino de la búsqueda.
  const t = await getTrack(trackId).catch(() => null);
  const titulo = (t?.titulo ?? String(body.titulo ?? "")).trim().slice(0, 80);
  const artista = (t?.artista ?? String(body.artista ?? "")).trim().slice(0, 80);
  if (!titulo || !artista) return NextResponse.json({ ok: false, message: "No pudimos leer ese tema. Probá con otro" }, { status: 400 });

  const { data, error } = await supabase.rpc("playlist_add_track", { p_titulo: titulo, p_artista: artista, p_spotify_id: trackId });
  if (error) return NextResponse.json({ ok: false, message: error.message }, { status: 400 });
  const r = data as { id: number; nuevo: boolean; points: number };
  revalidateTag("playlist", { expire: 0 });

  if (!r.nuevo) {
    return NextResponse.json({ ok: true, nuevo: false, message: "Ese tema ya estaba en la lista: le sumamos tu voto 🎵" });
  }

  let enSpotify = false;
  if (spotifyCanAdd()) {
    try {
      await addToPlaylist(trackId);
      enSpotify = true;
    } catch (e) {
      console.error(e);
    }
  }
  return NextResponse.json({
    ok: true,
    nuevo: true,
    enSpotify,
    points: r.points,
    message: enSpotify
      ? `¡Listo! «${titulo}» ya está en la playlist de la 152. +${r.points} pts 🎵`
      : `¡Tema sumado! +${r.points} pts. Entra en la votación y lo pasamos a Spotify en breve.`,
  });
}
