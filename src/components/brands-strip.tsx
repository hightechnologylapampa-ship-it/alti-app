import { BRANDS } from "@/lib/config";

export function BrandsStrip() {
  if (!BRANDS.length) return null;
  return (
    <ul className="grid grid-cols-3 gap-2">
      {BRANDS.map((b) => {
        const inner = b.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={b.logo} alt={b.name} loading="lazy" className="max-h-8 w-auto max-w-full object-contain" />
        ) : (
          <span className="text-lg font-bold tracking-wide text-offwhite">{b.name}</span>
        );
        const content = (
          <>
            {inner}
            {b.line && <span className="mt-0.5 text-center text-[10px] leading-tight text-cloud">{b.line}</span>}
          </>
        );
        const cls = "flex h-20 flex-col items-center justify-center rounded-2xl border border-line bg-surface px-2";
        return (
          <li key={b.name}>
            {b.url ? (
              <a href={b.url} target="_blank" rel="noopener" className={cls}>{content}</a>
            ) : (
              <div className={cls}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
