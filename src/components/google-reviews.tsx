import { ExternalLink, PenLine } from "lucide-react";
import type { GoogleReviewsData } from "@/lib/google-reviews";
import { Stars, longDate } from "./ui";

function GoogleG({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** Resumen compacto (home) */
export function GoogleRatingSummary({ data }: { data: GoogleReviewsData }) {
  const has = data.total > 0;
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
      <p className="text-4xl font-bold tracking-tight">{has ? data.rating.toFixed(1) : "–"}</p>
      <div className="flex-1 text-sm">
        <Stars value={data.rating} />
        <p className="mt-1 flex items-center gap-1.5 text-muted">
          <GoogleG className="size-3.5" />
          {has ? `${data.total} opiniones en Google` : "Sé el primero en opinar en Google"}
        </p>
      </div>
    </div>
  );
}

function Avatar({ name, photo }: { name: string; photo: string | null }) {
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" className="size-10 rounded-full object-cover" />;
  }
  return (
    <span className="grid size-10 place-items-center rounded-full bg-mango font-bold text-black">
      {name.trim()[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

/** Bloque completo (pantalla de reseñas) */
export function GoogleReviews({ data }: { data: GoogleReviewsData }) {
  return (
    <section>
      {/* Resumen */}
      <div className="rounded-2xl bg-offwhite p-5 text-black">
        <div className="flex items-center gap-2 text-sm font-medium text-zeus/70">
          <GoogleG /> Reseñas de Google
        </div>
        <div className="mt-2 flex items-end gap-3">
          <p className="text-5xl leading-none font-bold tracking-tight">{data.total ? data.rating.toFixed(1) : "–"}</p>
          <div className="pb-1">
            <Stars value={data.rating} size={18} />
            <p className="mt-1 text-sm text-zeus/70">
              {data.total ? `${data.total} ${data.total === 1 ? "opinión" : "opiniones"}` : "Todavía sin opiniones cargadas"}
            </p>
          </div>
        </div>
        <a
          href={data.writeReviewUrl}
          target="_blank"
          rel="noopener"
          className="mt-4 flex h-12 items-center justify-center gap-2 rounded-xl bg-mango font-bold text-black active:scale-[0.98]"
        >
          <PenLine className="size-4" /> Dejar tu reseña en Google Maps
        </a>
      </div>

      {data.source === "fallback" && data.reviews.length === 0 && (
        <p className="mt-4 rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
          No pudimos traer las opiniones de Google en este momento. Podés leerlas todas en Google Maps.
        </p>
      )}

      {/* Listado */}
      {data.reviews.length > 0 && (
        <ul className="mt-4 space-y-3">
          {data.reviews.map((r, i) => (
            <li key={`${r.author}-${i}`} className="rounded-2xl bg-offwhite p-4 text-black">
              <div className="flex items-center gap-3">
                <Avatar name={r.author} photo={r.photoUrl} />
                <div className="min-w-0 flex-1">
                  {r.authorUrl ? (
                    <a href={r.authorUrl} target="_blank" rel="noopener" className="block truncate font-bold">{r.author}</a>
                  ) : (
                    <p className="truncate font-bold">{r.author}</p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-zeus/60">
                    <Stars value={r.rating} size={12} />
                    <span>{r.relativeTime ?? (r.publishTime ? longDate(r.publishTime) : "")}</span>
                  </div>
                </div>
                <GoogleG className="size-4 shrink-0" />
              </div>
              {r.text && <p className="mt-3 text-[15px] leading-relaxed text-zeus">{r.text}</p>}
            </li>
          ))}
        </ul>
      )}

      <a href={data.mapsUrl} target="_blank" rel="noopener" className="mt-4 flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-brand">
        Ver todas las opiniones en Google Maps <ExternalLink className="size-3.5" />
      </a>
    </section>
  );
}
