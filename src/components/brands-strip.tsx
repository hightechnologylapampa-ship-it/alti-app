import { BRANDS } from "@/lib/config";

/** Grilla "Marcas que comercializamos": logo (o nombre) + línea de producto. */
export function BrandsStrip() {
  if (!BRANDS.length) return null;
  return (
    <ul className="grid grid-cols-3 gap-x-2 gap-y-3">
      {BRANDS.map((b) => {
        const tile = b.logo ? (
          <div
            className={`flex h-16 items-center justify-center overflow-hidden rounded-2xl ${b.cover ? "" : "px-3 py-2"}`}
            style={{ background: b.logoBg ?? "var(--color-surface)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={b.logo}
              alt={b.name}
              loading="lazy"
              className={b.cover ? "h-full w-full object-cover" : "max-h-full w-auto max-w-full object-contain"}
            />
          </div>
        ) : (
          <div className="flex h-16 items-center justify-center rounded-2xl border border-line bg-surface px-2">
            <span className="text-lg font-bold tracking-wide text-offwhite">{b.name}</span>
          </div>
        );
        const body = (
          <>
            {tile}
            {b.line && <p className="mt-1 text-center text-[10px] leading-tight text-cloud">{b.line}</p>}
          </>
        );
        return <li key={b.name}>{b.url ? <a href={b.url} target="_blank" rel="noopener">{body}</a> : body}</li>;
      })}
    </ul>
  );
}
