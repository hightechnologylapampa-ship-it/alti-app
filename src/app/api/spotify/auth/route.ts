import { randomBytes } from "node:crypto";
import { connection, NextResponse, type NextRequest } from "next/server";
import { getCurrentProfile } from "@/lib/auth";
import { SPOTIFY_SCOPES, spotifyAuthEnabled } from "@/lib/spotify";

/**
 * GET /api/spotify/auth — se usa UNA vez: el dueño de la playlist autoriza a la app
 * y /api/spotify/callback le muestra el refresh token para cargarlo en Vercel.
 * Queda apagado solo cuando SPOTIFY_PLAYLIST_OWNER_REFRESH_TOKEN ya está cargado
 * (para volver a generarlo: SPOTIFY_AUTH_ENABLED=1). Solo staff/admin de la app.
 */
export async function GET(request: NextRequest) {
  await connection();
  if (!spotifyAuthEnabled()) return new NextResponse("No disponible", { status: 404 });
  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "staff" && profile.role !== "admin")) {
    return NextResponse.redirect(new URL("/ingresar?next=/api/spotify/auth", request.nextUrl.origin));
  }

  const state = randomBytes(16).toString("hex");
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI || `${request.nextUrl.origin}/api/spotify/callback`;
  const url = new URL("https://accounts.spotify.com/authorize");
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: process.env.SPOTIFY_CLIENT_ID ?? "",
    scope: SPOTIFY_SCOPES,
    redirect_uri: redirectUri,
    state,
    show_dialog: "true",
  }).toString();

  const res = NextResponse.redirect(url);
  res.cookies.set("spotify_oauth_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/spotify", maxAge: 600 });
  return res;
}
