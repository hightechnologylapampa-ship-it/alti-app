import Link from "next/link";
import { Trophy } from "lucide-react";
import { getRanking } from "@/lib/data";

const MEDAL = ["🥇", "🥈", "🥉"];
const nf = new Intl.NumberFormat("es-AR");

/** Inicio: podio de la semana en una línea + acceso al ranking completo. Sale del caché. */
export async function RankingWidget({ className = "" }: { className?: string }) {
  const top = await getRanking("semana", 3);
  return (
    <Link
      href="/ranking"
      className={`block rounded-2xl border border-points/40 bg-zeus p-4 transition active:scale-[0.98] ${className}`}
    >
      <span className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-points/15 text-points">
          <Trophy className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">Ranking de Alti Puntos</span>
          <span className="block text-xs text-muted">Top 10 de la semana y de siempre</span>
        </span>
        <span className="font-bold text-points">Ver →</span>
      </span>
      {top.length > 0 && (
        <ol className="mt-3 grid grid-cols-3 gap-2">
          {top.map((r) => (
            <li key={r.pos} className="min-w-0 rounded-xl bg-black/40 px-2 py-1.5 text-center">
              <span className="block truncate text-xs font-medium">{MEDAL[r.pos - 1]} {r.display_name}</span>
              <span className="block text-sm font-bold text-mango tabular-nums">{nf.format(r.points)}</span>
            </li>
          ))}
        </ol>
      )}
    </Link>
  );
}
