"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ThumbsUp } from "lucide-react";
import { toggleTipUtil } from "@/lib/actions";
import { agruparPorLugar, TIP_CATEGORIA, TIP_CATEGORIAS, type RouteTip, type TipCategoria } from "@/lib/playlist";
import { Stars } from "@/components/ui";

export function TipsList({ tips, utiles, mios, loggedIn }: { tips: RouteTip[]; utiles: number[]; mios: number[]; loggedIn: boolean }) {
  const [filtro, setFiltro] = useState<TipCategoria | null>(null);
  const grupos = agruparPorLugar(filtro ? tips.filter((t) => t.categoria === filtro) : tips);
  const util = new Set(utiles);
  const propio = new Set(mios);

  return (
    <>
      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 text-sm [scrollbar-width:none]">
        <Chip on={filtro === null} onClick={() => setFiltro(null)}>Todos</Chip>
        {TIP_CATEGORIAS.map((c) => (
          <Chip key={c.id} on={filtro === c.id} onClick={() => setFiltro(c.id)}>{c.emoji} {c.nombre}</Chip>
        ))}
      </div>
      {grupos.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">Todavía no hay tips en esta categoría. ¡Pasá el primero!</p>
      ) : (
        <ul className="space-y-3">
          {grupos.map((g) => (
            <li key={g.key} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-xl">{TIP_CATEGORIA[g.categoria].emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-tight">{g.lugar}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                    <Stars value={g.promedio} size={13} />
                    <span className="font-bold text-ink">{g.promedio.toLocaleString("es-AR", { minimumFractionDigits: 1 })}</span>
                    · {g.total} {g.total === 1 ? "viajero" : "viajeros"} · {TIP_CATEGORIA[g.categoria].nombre}
                  </p>
                </div>
              </div>
              <ul className="mt-3 space-y-3 border-t border-line pt-3">
                {g.tips.map((t) => (
                  <li key={t.id}>
                    <p className="text-sm">“{t.texto}”</p>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted">
                      <Stars value={t.estrellas} size={11} />
                      <span className="truncate">{t.display_name} {t.kind === "viajero" ? "🚗" : "🏠"}</span>
                      <UtilButton tip={t} marcado={util.has(t.id)} propio={propio.has(t.id)} loggedIn={loggedIn} />
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`shrink-0 rounded-full border px-3 py-1.5 ${on ? "border-mango bg-mango text-black font-bold" : "border-line text-muted"}`}>
      {children}
    </button>
  );
}

function UtilButton({ tip, marcado, propio, loggedIn }: { tip: RouteTip; marcado: boolean; propio: boolean; loggedIn: boolean }) {
  const router = useRouter();
  const [s, flip] = useOptimistic({ n: tip.utiles, on: marcado }, (x) => ({ on: !x.on, n: x.n + (x.on ? -1 : 1) }));
  const [pending, start] = useTransition();
  if (propio) return <span className="ml-auto shrink-0">Tu tip · {tip.utiles} útil</span>;
  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={s.on}
      onClick={() => {
        if (!loggedIn) return router.push("/ingresar?next=/aliados%23tips");
        start(async () => {
          flip(null);
          await toggleTipUtil(tip.id);
        });
      }}
      className={`ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 active:scale-95 ${s.on ? "bg-mango font-bold text-black" : "bg-surface-2"}`}
    >
      <ThumbsUp className="size-3" /> Útil · {s.n}
    </button>
  );
}
