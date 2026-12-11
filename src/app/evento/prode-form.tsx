"use client";

import { useActionState, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { guardarProde, type ActionState } from "@/lib/actions";
import { horaEvento, type MiPrediccion } from "@/lib/eventos";
import { FormMessage, SubmitButton } from "@/components/form-bits";

function Stepper({ name, label, value, onChange }: { name: string; label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="line-clamp-2 min-h-[2.5rem] text-center text-sm leading-tight font-bold">{label}</p>
      <input type="hidden" name={name} value={value} />
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} aria-label={`Un gol menos para ${label}`}
          className="grid size-10 place-items-center rounded-full bg-surface-2 text-muted active:scale-95">
          <Minus className="size-4" />
        </button>
        <span className="w-10 text-center font-mono text-4xl font-bold tabular-nums" aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(20, value + 1))} aria-label={`Un gol más para ${label}`}
          className="grid size-10 place-items-center rounded-full bg-brand text-bg active:scale-95">
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function ProdeForm({ eventoId, local, visitante, empieza, existente }: {
  eventoId: number; local: string; visitante: string; empieza: string; existente: MiPrediccion | null;
}) {
  const [state, action] = useActionState<ActionState, FormData>(guardarProde, null);
  const [gl, setGl] = useState(existente?.goles_local ?? 0);
  const [gv, setGv] = useState(existente?.goles_visitante ?? 0);
  const ganador = gl > gv ? `Gana ${local}` : gl < gv ? `Gana ${visitante}` : "Empate";
  const guardado = !!existente || !!state?.ok;

  return (
    <form action={action} className="mt-4 rounded-2xl border border-mango/40 bg-mango/5 p-4">
      <input type="hidden" name="evento" value={eventoId} />
      <div className="flex items-baseline justify-between">
        <p className="font-bold">{guardado ? "Tu prode" : "Hacé tu prode"}</p>
        <p className="text-xs text-muted">Cierra {horaEvento(empieza)} hs</p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Stepper name="local" label={local} value={gl} onChange={setGl} />
        <Stepper name="visitante" label={visitante} value={gv} onChange={setGv} />
      </div>
      <p className="mt-3 text-center text-sm text-muted">Tu pronóstico: <b className="text-ink">{ganador}</b></p>
      <SubmitButton className="mt-3">{guardado ? "Guardar cambios" : "Guardar mi prode"}</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
