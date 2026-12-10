import Link from "next/link";
import { Route } from "lucide-react";
import { getKmMes } from "@/lib/data";
import { RUTA_40_KM, metaKm } from "@/lib/pasaporte";

const nf = new Intl.NumberFormat("es-AR");

/**
 * Contador comunitario de km del mes (Inicio y Pasaporte).
 * Suma los km de todos los viajeros que sellaron su pasaporte en Alti este mes.
 */
export async function KmComunidad({ link = true }: { link?: boolean }) {
  const { mes, km, checkins, viajeros } = await getKmMes();
  const meta = metaKm(km);
  const pct = Math.max(2, Math.min(100, (km / meta) * 100));
  const vueltas = km / RUTA_40_KM;

  const inner = (
    <>
      <span className="pointer-events-none absolute -top-12 -left-10 size-32 rounded-full bg-mango/20 blur-2xl" />
      <div className="relative flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-mango uppercase">
          <Route className="size-3.5 shrink-0" /> Km de la comunidad · {mes}
        </p>
        {link && <span className="shrink-0 text-xs font-bold text-mango">Sellar →</span>}
      </div>
      <p className="relative mt-1.5 text-3xl font-bold tracking-tight tabular-nums">
        {nf.format(km)} <span className="text-base font-medium text-muted">km</span>
      </p>

      {/* Barra tipo ruta: asfalto + línea punteada + avance Mango */}
      <div
        className="relative mt-3 h-3 overflow-hidden rounded-full bg-black"
        role="progressbar"
        aria-label={`Meta del mes: ${nf.format(meta)} km`}
        aria-valuemin={0}
        aria-valuemax={meta}
        aria-valuenow={km}
      >
        <span className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#ccc4b9_0_8px,transparent_8px_16px)] opacity-40" />
        <span className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-mango/70 to-mango" style={{ width: `${pct}%` }} />
      </div>
      <div className="relative mt-1.5 flex justify-between text-[11px] text-muted">
        <span>
          {viajeros} {viajeros === 1 ? "viajero" : "viajeros"} · {checkins} {checkins === 1 ? "sello" : "sellos"}
          {vueltas >= 0.1 && <> · ≈ {vueltas.toLocaleString("es-AR", { maximumFractionDigits: 1 })} Ruta 40</>}
        </span>
        <span>Meta {nf.format(meta)} km</span>
      </div>
    </>
  );

  const cls = "relative block overflow-hidden rounded-2xl border border-mango/40 bg-zeus p-4";
  return link ? (
    <Link href="/pasaporte" className={`${cls} transition active:scale-[0.98]`}>{inner}</Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
