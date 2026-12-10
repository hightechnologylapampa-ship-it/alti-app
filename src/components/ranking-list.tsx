import { Crown, Medal } from "lucide-react";
import { levelFor } from "@/lib/gamification";
import type { RankingRow } from "@/lib/ranking";

const MEDAL = ["🥇", "🥈", "🥉"];
const nf = new Intl.NumberFormat("es-AR");

/** Lista del ranking: top N + (si quedó afuera) la fila propia, separada. */
export function RankingList({ rows, me, empty }: { rows: RankingRow[]; me: RankingRow | null; empty: string }) {
  const meInTop = !!me && rows.some((r) => r.pos === me.pos);
  if (!rows.length && !me) {
    return <p className="rounded-2xl border border-line bg-surface p-4 text-center text-sm text-muted">{empty}</p>;
  }
  return (
    <>
      {rows.length > 0 && (
        <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {rows.map((r) => <RankingItem key={r.pos} r={r} me={r.pos === me?.pos} />)}
        </ol>
      )}
      {me && !meInTop && (
        <>
          <p className="my-1.5 text-center text-xs leading-none text-muted" aria-hidden>⋯</p>
          <ol className="overflow-hidden rounded-2xl border border-mango/50 bg-surface">
            <RankingItem r={me} me />
          </ol>
        </>
      )}
    </>
  );
}

export function RankingItem({ r, me }: { r: RankingRow; me?: boolean }) {
  const { current, index } = levelFor(r.lifetime_points);
  return (
    <li className={`flex items-center gap-3 px-3 py-2.5 text-sm ${me ? "bg-mango/10" : ""}`}>
      <span className="w-7 shrink-0 text-center font-bold text-muted tabular-nums">
        {r.pos <= 3 ? <span className="text-lg" aria-label={`Puesto ${r.pos}`}>{MEDAL[r.pos - 1]}</span> : `#${r.pos}`}
      </span>
      <span
        className={`relative grid size-9 shrink-0 place-items-center rounded-full font-bold ${
          r.pos === 1 ? "bg-mango text-black" : "bg-surface-2 text-ink"
        } ${me ? "ring-2 ring-ok" : ""}`}
        aria-hidden
      >
        {r.display_name?.[0]?.toUpperCase() ?? "?"}
        {r.pos === 1 && <Crown className="absolute -top-2.5 size-3.5 text-mango" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">
          {r.display_name}
          {me && <span className="ml-1 text-xs text-mango">(vos)</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
          <span>{r.kind === "local" ? "Local" : "Viajero"}</span>
          {index > 0 && (
            <span className="rounded-full bg-points/15 px-1.5 py-px font-bold text-points">{current.name}</span>
          )}
          {r.insignias > 0 && (
            <span className="inline-flex items-center gap-0.5" title={`${r.insignias} insignias del Pasaporte`}>
              <Medal className="size-3" /> {r.insignias}
            </span>
          )}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block font-bold text-mango tabular-nums">{nf.format(r.points)}</span>
        <span className="block text-[10px] text-muted">pts</span>
      </span>
    </li>
  );
}
