import Link from "next/link";
import { Music2 } from "lucide-react";

/** Acceso a la Playlist de la 152 (Inicio y Bitácora). */
export function PlaylistBanner({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/playlist"
      className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[#1ed760]/40 bg-zeus p-4 transition active:scale-[0.98] ${className}`}
    >
      <span className="pointer-events-none absolute -top-10 -right-8 size-28 rounded-full bg-[#1ed760]/20 blur-2xl" />
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#1ed760] text-black">
        <Music2 className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">Playlist de la 152</span>
        <span className="block text-xs text-muted">Sumá tus 2 temas para manejar y votá los de la semana.</span>
      </span>
      <span className="font-bold text-[#1ed760]">Sumá →</span>
    </Link>
  );
}
