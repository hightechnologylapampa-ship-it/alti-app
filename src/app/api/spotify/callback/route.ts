import { connection, NextResponse, type NextRequest } from "next/server";
import { getCurrentProfile } from "@/lib/auth";
import { exchangeCode, playlistOwner, spotifyAuthEnabled, spotifyMe } from "@/lib/spotify";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function page(title: string, body: string, status = 200) {
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>body{font-family:system-ui,sans-serif;background:#0b0f14;color:#e8edf2;max-width:640px;margin:0 auto;padding:24px;line-height:1.5}
h1{font-size:1.3rem}code,textarea{font-family:ui-monospace,monospace}textarea{width:100%;height:120px;background:#141a22;color:#e8edf2;border:1px solid #2a3340;border-radius:12px;padding:12px;font-size:13px;word-break:break-all}
button{margin-top:8px;height:44px;padding:0 16px;border:0;border-radius:12px;background:#1ed760;font-weight:700}.warn{background:#3a2a0a;border:1px solid #f5a623;border-radius:12px;padding:12px}</style>
</head><body>${body}</body></html>`;
  return new NextResponse(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

/** GET /api/spotify/callback — recibe el código de Spotify y muestra el refresh token del dueño (no se guarda en ningún lado). */
export async function GET(request: NextRequest) {
  await connection();
  if (!spotifyAuthEnabled()) return new NextResponse("No disponible", { status: 404 });
  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "staff" && profile.role !== "admin")) return new NextResponse("No autorizado", { status: 403 });

  const sp = request.nextUrl.searchParams;
  const state = sp.get("state");
  const cookieState = request.cookies.get("spotify_oauth_state")?.value;
  if (sp.get("error")) return page("Spotify", `<h1>Autorización cancelada</h1><p>${esc(sp.get("error") ?? "")}</p>`, 400);
  if (!state || state !== cookieState) return page("Spotify", "<h1>Sesión vencida</h1><p>Volvé a abrir <code>/api/spotify/auth</code>.</p>", 400);
  const code = sp.get("code");
  if (!code) return page("Spotify", "<h1>Falta el código</h1>", 400);

  const redirectUri = process.env.SPOTIFY_REDIRECT_URI || `${request.nextUrl.origin}/api/spotify/callback`;
  let tokens;
  try {
    tokens = await exchangeCode(code, redirectUri);
  } catch (e) {
    return page("Spotify", `<h1>No se pudo obtener el token</h1><p>${esc(e instanceof Error ? e.message : String(e))}</p>`, 502);
  }
  if (!tokens.refresh_token) return page("Spotify", "<h1>Spotify no devolvió refresh token</h1>", 502);

  const [me, pl] = await Promise.all([spotifyMe(tokens.access_token), playlistOwner(tokens.access_token)]);
  const mismatch = me && pl && me.id !== pl.owner.id && !pl.collaborative;
  const aviso = mismatch
    ? `<p class="warn">⚠️ Entraste como <b>${esc(me.display_name ?? me.id)}</b>, pero la playlist «${esc(pl.name)}» es de <b>${esc(pl.owner.display_name ?? pl.owner.id)}</b>. Con esta cuenta no se van a poder agregar temas: cerrá sesión en Spotify y repetí el paso con la cuenta dueña.</p>`
    : "";

  const res = page(
    "Token de Spotify",
    `<h1>✅ Spotify conectado${me ? ` como ${esc(me.display_name ?? me.id)}` : ""}</h1>
${pl ? `<p>Playlist: <b>${esc(pl.name)}</b></p>` : ""}${aviso}
<p>Copiá este valor y cargalo en Vercel → Settings → Environment Variables como <code>SPOTIFY_PLAYLIST_OWNER_REFRESH_TOKEN</code>. Después hacé un redeploy. Es una clave privada: no la compartas.</p>
<textarea id="t" readonly>${esc(tokens.refresh_token)}</textarea>
<button onclick="navigator.clipboard.writeText(document.getElementById('t').value);this.textContent='Copiado ✓'">Copiar token</button>
<p>Una vez cargado, esta pantalla se apaga sola.</p>`,
  );
  res.cookies.delete({ name: "spotify_oauth_state", path: "/api/spotify" });
  return res;
}
