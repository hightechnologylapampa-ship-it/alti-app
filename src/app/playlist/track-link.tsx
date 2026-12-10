import { spotifySearchUrl, spotifyTrackUrl, type PlaylistTrack } from "@/lib/playlist";

/** Abre el tema en Spotify (link directo si lo tenemos, si no la búsqueda). */
export function TrackLink({ t }: { t: PlaylistTrack }) {
  const href = t.spotify_track_id ? spotifyTrackUrl(t.spotify_track_id) : spotifySearchUrl(`${t.titulo} ${t.artista}`);
  return (
    <a href={href} target="_blank" rel="noopener" className="shrink-0 font-bold text-[#1ed760]">
      ▶ Escuchar
    </a>
  );
}
