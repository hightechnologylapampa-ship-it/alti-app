"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { reportRouteAlert, type ActionState } from "@/lib/actions";
import { ALERT_GROUPS, ALERT_KIND, DEFAULT_TRAMO, NOTE_MAX, TRAMO_GROUPS, TRAMOS, type RouteAlertKind } from "@/lib/pulso";
import { FormMessage, SubmitButton } from "@/components/form-bits";

const LAST_TRAMO = "alti:pulso:tramo";

export function PulsoReporter({ loggedIn, next = "/comunidad" }: { loggedIn: boolean; next?: string }) {
  const [kind, setKind] = useState<RouteAlertKind | null>(null);
  const [tramo, setTramo] = useState<string>(DEFAULT_TRAMO);
  const [ruta, setRuta] = useState<string>(TRAMO_GROUPS[0].ruta);
  const [state, action] = useActionState<ActionState, FormData>(async (prev, fd) => {
    const r = await reportRouteAlert(prev, fd);
    if (r?.ok) setKind(null);
    return r;
  }, null);

  const pickKind = (k: RouteAlertKind | null) => {
    // Recordamos el último tramo usado: así reportar es casi siempre un solo toque + "Avisar".
    if (k && !kind) {
      const saved = localStorage.getItem(LAST_TRAMO);
      const t = saved && TRAMOS.some((x) => x.label === saved) ? saved : DEFAULT_TRAMO;
      setTramo(t);
      setRuta(TRAMO_GROUPS.find((g) => g.tramos.some((x) => x.label === t))?.ruta ?? TRAMO_GROUPS[0].ruta);
    }
    setKind(k);
  };

  const pickTramo = (t: string) => {
    setTramo(t);
    localStorage.setItem(LAST_TRAMO, t);
  };

  return (
    <div>
      {ALERT_GROUPS.map((g) => (
        <div key={g.title} className="mb-3 last:mb-0">
          <p className="mb-1.5 text-[11px] font-bold tracking-wide text-muted uppercase">{g.title}</p>
          <div className="grid grid-cols-4 gap-2">
            {g.kinds.map((k) => {
              const active = kind === k.kind;
              const cls = `flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border px-1 py-2 text-center text-[11px] leading-tight font-bold transition active:scale-95 ${
                active ? "border-mango bg-mango text-black" : "border-line bg-surface-2 text-ink hover:border-mango/60"
              }`;
              const inner = (
                <>
                  <span className="text-2xl leading-none" aria-hidden>{k.emoji}</span>
                  {k.label}
                </>
              );
              return loggedIn ? (
                <button key={k.kind} type="button" aria-pressed={active} onClick={() => pickKind(active ? null : k.kind)} className={cls}>
                  {inner}
                </button>
              ) : (
                <Link key={k.kind} href={`/ingresar?next=${next}`} className={cls}>
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>
      ))}

      {kind && (
        <form action={action} className="mt-3 space-y-3 rounded-2xl border border-mango/50 bg-black/50 p-3">
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="tramo" value={tramo} />
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold">
              {ALERT_KIND[kind].emoji} {ALERT_KIND[kind].label} · ¿dónde?
            </p>
            <button type="button" onClick={() => setKind(null)} aria-label="Cancelar" className="p-1 text-muted">
              <X className="size-4" />
            </button>
          </div>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5" role="tablist" aria-label="Ruta">
            {TRAMO_GROUPS.map((g) => (
              <button
                key={g.ruta}
                type="button"
                role="tab"
                aria-selected={ruta === g.ruta}
                onClick={() => setRuta(g.ruta)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${
                  ruta === g.ruta ? "bg-mango text-black" : "bg-surface-2 text-muted"
                }`}
              >
                {g.ruta}
              </button>
            ))}
          </div>
          {TRAMO_GROUPS.filter((g) => g.ruta === ruta).map((g) => (
            <div key={g.ruta}>
              <p className="mb-1.5 text-[11px] text-muted">{g.descripcion}</p>
              <div className="flex flex-wrap gap-1.5">
                {g.tramos.map((t) => {
                  const short = t.label.split(" · ")[1] ?? t.label;
                  return (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => pickTramo(t.label)}
                      aria-pressed={tramo === t.label}
                      title={t.detalle}
                      className={`rounded-full border px-3 py-1.5 text-xs ${
                        tramo === t.label ? "border-mango bg-mango/15 font-bold text-mango" : "border-line text-muted"
                      }`}
                    >
                      {short}
                      {t.km && <span className="ml-1 opacity-60">~{t.km} km</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="text-[11px] text-ink/80">
            📍 {TRAMOS.find((t) => t.label === tramo)?.detalle ?? tramo}
          </p>
          <div className="flex gap-2">
            <input
              name="note"
              maxLength={NOTE_MAX}
              placeholder={kind === "otro" ? "¿Qué pasa? (ej: auto detenido en la banquina)" : "Detalle opcional (ej: mano a Acha)"}
              required={kind === "otro"}
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-base outline-none placeholder:text-muted/70 focus:border-mango"
            />
            <input
              name="km"
              type="number"
              inputMode="numeric"
              min={0}
              max={999}
              placeholder="Km"
              aria-label="Km aproximado (opcional)"
              className="h-11 w-20 shrink-0 rounded-xl border border-line bg-surface-2 px-3 text-base outline-none placeholder:text-muted/70 focus:border-mango"
            />
          </div>
          <SubmitButton className="h-11">Avisar a la ruta</SubmitButton>
        </form>
      )}
      <FormMessage state={state} />
    </div>
  );
}
