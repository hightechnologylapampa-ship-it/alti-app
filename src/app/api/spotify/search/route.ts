import { NextResponse, type NextRequest } from "next/server";
import { serverClient } from "@/lib/supabase/server";
import { isDemo } from "@/lib/supabase/env";
import { searchTracks, spotifyConfigured } from "@/lib/spotify";

/** GET /api/spotify/search?q=... → hasta 10 temas de Spotify (Client Credentials). */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return NextResponse.json({ items: [] });
  if (!spotifyConfigured()) return NextResponse.json({ error: "La búsqueda de Spotify todavía no está configurada" }, { status: 503 });

  // Solo para gente logueada en la app: evita que terceros usen nuestra cuota de Spotify.
  if (!isDemo) {
    const supabase = await serverClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Ingresá para buscar temas" }, { status: 401 });
  }

  try {
    const items = await searchTracks(q);
    return NextResponse.json({ items }, { headers: { "Cache-Control": "private, max-age=60" } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Spotify no respondió. Probá de nuevo en un ratito" }, { status: 502 });
  }
}
