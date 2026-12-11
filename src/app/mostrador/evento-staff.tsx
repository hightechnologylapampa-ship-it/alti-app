"use client";

import { useActionState, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { staffMarcador, staffTerminarEvento, type ActionState } from "@/lib/actions";
import type { Evento } from "@/lib/eventos";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";

function Goles({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="min-w-0 flex-1 truncate font-bold">{label}</span>
      <button type="button" onClick={() => onChange(Math.max(0, value - 1))} aria-label={`Restar gol a ${label}`}
        className="grid size-10 place-items-center rounded-full bg-surface-2"><Minus className="size-4" /></button>
      <span className="w-8 text-center font-mono text-2xl font-bold tabular-nums">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label={`Gol de ${label}`}
        className="grid size-10 place-items-center rounded-full bg-brand text-bg"><Plus className="size-4" /></button>
    </div>
  );
}

/** Marcador en vivo + cierre del evento (reparte los puntos del prode). */
export function EventoStaff({ e }: { e: Evento }) {
  const [gl, setGl] = useState(e.goles_local ?? 0);
  const [gv, setGv] = useState(e.goles_visitante ?? 0);
  const [mState, mAction] = useActionState<ActionState, FormData>(staffMarcador, null);
  const [tState, tAction] = useActionState<ActionState, FormData>(staffTerminarEvento, null);

  return (
    <div className="space-y-3 rounded-2xl border border-[#E30613]/50 bg-[#E30613]/5 p-4">
      <p className="font-bold">{e.emoji ?? "⚽"} {e.titulo} · marcador en vivo</p>
      <form action={mAction} className="space-y-2">
        <input type="hidden" name="evento" value={e.id} />
        <input type="hidden" name="local" value={gl} />
        <input type="hidden" name="visitante" value={gv} />
        <Goles label={e.local} value={gl} onChange={setGl} />
        <Goles label={e.visitante} value={gv} onChange={setGv} />
        <input name="estado" defaultValue={e.estado_texto ?? ""} maxLength={30}
          placeholder={`Estado (opcional): "PT 30'", "Entretiempo"…`} className={inputCls} />
        <SubmitButton>Publicar marcador</SubmitButton>
        <FormMessage state={mState} />
      </form>

      {e.prode && (
        <form action={tAction} className="space-y-2 border-t border-line pt-3">
          <input type="hidden" name="evento" value={e.id} />
          <input type="hidden" name="local" value={gl} />
          <input type="hidden" name="visitante" value={gv} />
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="confirmar" className="mt-0.5 size-4 accent-[var(--color-brand)]" />
            <span>Terminó <b>{e.local} {gl} - {gv} {e.visitante}</b> (90&apos; + alargue, sin penales). Repartir los puntos del prode. No se puede deshacer.</span>
          </label>
          <SubmitButton variant="secondary">Terminar y repartir puntos</SubmitButton>
          <FormMessage state={tState} />
        </form>
      )}
    </div>
  );
}
