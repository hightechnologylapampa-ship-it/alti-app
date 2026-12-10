import Link from "next/link";
import { getVisitasMes } from "@/lib/data";

/** Inicio: cuántos viajeros firmaron el libro de visitas este mes. */
export async function RinconContador({ className = "" }: { className?: string }) {
  const { mes, visitas, fotos } = await getVisitasMes();
  return (
    <Link
      href="/rincon"
      className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[#5a3d22] bg-gradient-to-r from-[#3a2616] to-zeus p-4 transition active:scale-[0.98] ${className}`}
    >
      <span className="pointer-events-none absolute -top-10 -left-8 size-28 rounded-full bg-mango/20 blur-2xl" />
      {fotos.length ? (
        <span className="relative flex shrink-0 -space-x-3">
          {fotos.slice(0, 3).map((f, i) => (
            <span key={f} className={`block size-11 rounded-[3px] bg-[#fbf7ef] p-0.5 shadow-md ${i % 2 ? "rotate-6" : "-rotate-6"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f} alt="" loading="lazy" className="size-full rounded-[2px] object-cover" />
            </span>
          ))}
        </span>
      ) : (
        <span className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-mango/20 text-2xl">🧉</span>
      )}
      <span className="relative min-w-0 flex-1">
        <span className="block text-[11px] font-bold tracking-widest text-mango uppercase">🧉 Rincón del Mate</span>
        <span className="block font-bold">
          {visitas > 0 ? (
            <><span className="tabular-nums">{visitas}</span> {visitas === 1 ? "visita" : "visitas"} en {mes}</>
          ) : (
            `Dejá la primera postal de ${mes}`
          )}
        </span>
        <span className="block text-xs text-muted">Postales de viajeros en el libro de visitas.</span>
      </span>
      <span className="relative font-bold text-mango">→</span>
    </Link>
  );
}
