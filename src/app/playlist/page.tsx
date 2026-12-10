import type { Metadata } from "next";
import { Suspense } from "react";
import { Crown, Music2 } from "lucide-react";
import { getPlaylistSemana } from "@/lib/data";
import { getCurrentProfile, getMyPlaylist } from "@/lib/auth";
import { isDemo } from "@/lib/supabase/env";
import { SPOTIFY_PLAYLIST_ID, SPOTIFY_PLAYLIST_URL, TEMAS_POR_SEMANA, PUNTOS_TEMA, type PlaylistTrack } from "@/lib/playlist";
import { Card, DemoNotice, PageHeader, SectionTitle, Skeleton } from "@/components/ui";
import { spotifyConfigured } from "@/lib/spotify";
import { TrackForm } from "./track-form";
import { TrackSearch } from "./track-search";
import { VoteButton } from "./vote-button";
import { TrackLink } from "./track-link";

export const metadata: Metadata = {
  title: "Playlist de la 152",
  description: "La playlist colaborativa que suena en Alti: sumá tus 2 temas infaltables para manejar y votá los mejores de la semana.",
};

export default function PlaylistPage() {
  return (
    <>
      <PageHeader eyebrow="Playlist de la 152" title="La música que suena en la ruta">
        Sumá tus {TEMAS_POR_SEMANA} temas infaltables para manejar. Suenan en el local y la comunidad vota los mejores de la semana.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}

      <SpotifyCard />

      <SectionTitle title="Podio de la semana" />
      <p className="-mt-2 mb-3 text-xs text-muted">Se reinicia cada lunes a las 00:00. Un voto por tema por semana.</p>
      <Suspense fallback={<Skeleton className="h-44" />}>
        <Podio />
      </Suspense>

      <div id="sumar" className="scroll-mt-4">
        <SectionTitle title="Sumá tu tema" />
        <Suspense fallback={<Skeleton className="h-56" />}>
          <Sumar />
        </Suspense>
      </div>

      <SectionTitle title="Temas de la comunidad" />
      <Suspense fallback={<Skeleton className="h-72" />}>
        <Temas />
      </Suspense>
    </>
  );
}

function SpotifyCard() {
  const external = !!SPOTIFY_PLAYLIST_URL;
  return (
    <Card className="relative overflow-hidden border-mango/40 bg-zeus">
      <span className="pointer-events-none absolute -top-12 -right-10 size-36 rounded-full bg-mango/25 blur-2xl" />
      <div className="relative flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-mango text-black">
          <Music2 className="size-6" />
        </span>
        <p className="text-sm">
          <span className="block font-bold">Suena ahora en Alti</span>
          <span className="block text-muted">Playlist colaborativa · Ruta 152</span>
        </p>
      </div>
      {SPOTIFY_PLAYLIST_ID && (
        <iframe
          title="Playlist de la 152 en Spotify"
          src={`https://open.spotify.com/embed/playlist/${SPOTIFY_PLAYLIST_ID}?utm_source=generator&theme=0`}
          className="relative mt-4 h-[152px] w-full rounded-xl border-0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      )}
      <div className="relative mt-4 grid grid-cols-2 gap-2 text-sm font-bold">
        <a
          href="#sumar"
          className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1ed760] text-black active:scale-[0.98]"
        >
          Sumá tu tema 🎵
        </a>
        {external && (
          <a href={SPOTIFY_PLAYLIST_URL} target="_blank" rel="noopener" className="col-span-2 flex h-11 items-center justify-center rounded-xl bg-surface-2">
            Seguir la playlist en Spotify
          </a>
        )}
      </div>
    </Card>
  );
}

async function Podio() {
  const [semana, pasada] = await Promise.all([getPlaylistSemana(0), getPlaylistSemana(1)]);
  const top = semana.filter((t) => t.votos > 0).slice(0, 3);
  const ganador = pasada.find((t) => t.votos > 0);
  return (
    <>
      {top.length === 0 ? (
        <Card className="text-center text-sm text-muted">Todavía no hay votos esta semana. ¡Votá tu favorito y llevalo al podio!</Card>
      ) : (
        <ol className="grid grid-cols-3 items-end gap-2">
          {[top[1], top[0], top[2]].map((t, i) => {
            const pos = i === 1 ? 1 : i === 0 ? 2 : 3;
            if (!t) return <li key={pos} />;
            const h = pos === 1 ? "pt-6 pb-4" : pos === 2 ? "pt-4 pb-3" : "pt-3 pb-3";
            return (
              <li key={t.id} className={`rounded-2xl border text-center ${pos === 1 ? "border-mango bg-mango/10" : "border-line bg-surface"} px-2 ${h}`}>
                <span className="text-2xl">{pos === 1 ? "🥇" : pos === 2 ? "🥈" : "🥉"}</span>
                <p className="mt-1 line-clamp-2 text-sm leading-tight font-bold">{t.titulo}</p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">{t.artista}</p>
                <p className="mt-2 text-xs font-bold text-mango">{t.votos} {t.votos === 1 ? "voto" : "votos"}</p>
              </li>
            );
          })}
        </ol>
      )}
      {ganador && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <Crown className="size-3.5 text-mango" /> Ganador de la semana pasada:
          <span className="truncate font-bold text-ink">{ganador.titulo} · {ganador.artista}</span>
        </p>
      )}
    </>
  );
}

async function Sumar() {
  const profile = await getCurrentProfile();
  const mio = profile ? await getMyPlaylist(profile.id) : null;
  const restantes = mio ? Math.max(0, TEMAS_POR_SEMANA - mio.sumadosSemana) : TEMAS_POR_SEMANA;
  return (
    <Card>
      {profile && spotifyConfigured() ? (
        <TrackSearch restantes={restantes} />
      ) : (
        <TrackForm loggedIn={!!profile} restantes={restantes} />
      )}
      <p className="mt-3 text-center text-[11px] text-muted">+{PUNTOS_TEMA} Alti Puntos por tema · {TEMAS_POR_SEMANA} temas por semana</p>
    </Card>
  );
}

async function Temas() {
  const [temas, profile] = await Promise.all([getPlaylistSemana(0), getCurrentProfile()]);
  const mio = profile ? await getMyPlaylist(profile.id) : null;
  if (!temas.length) return <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">Todavía no hay temas. ¡Sé el primero en sumar uno!</p>;
  const votados = new Set(mio?.votados ?? []);
  const mios = new Set(mio?.mios ?? []);
  return (
    <ul className="space-y-2">
      {temas.map((t: PlaylistTrack) => (
        <li key={t.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold leading-tight">{t.titulo}</p>
            <p className="truncate text-xs text-muted">{t.artista}</p>
            <p className="mt-1 flex items-center gap-2 text-[11px] text-muted">
              <span className="truncate">Lo sumó {t.display_name} {t.kind === "viajero" ? "🚗" : "🏠"}</span>
              <TrackLink t={t} />
            </p>
          </div>
          <VoteButton trackId={t.id} votos={t.votos} votado={votados.has(t.id)} propio={mios.has(t.id)} loggedIn={!!profile} />
        </li>
      ))}
    </ul>
  );
}
