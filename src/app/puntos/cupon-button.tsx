"use client";

import { useActionState } from "react";
import { generarCupon, type ActionState } from "@/lib/actions";
import { FormMessage } from "@/components/form-bits";

export function GenerarCuponButton({ falta }: { falta: number }) {
  const [state, action, pending] = useActionState<ActionState>(generarCupon, null);
  return (
    <form action={action} className="mt-3">
      <button
        disabled={falta > 0 || pending}
        className="h-12 w-full rounded-xl bg-points font-bold text-bg disabled:bg-surface-2 disabled:text-muted"
      >
        {pending ? "Generando…" : falta > 0 ? `Te faltan ${falta} puntos` : "Generar mi cupón QR"}
      </button>
      {state && !state.ok && <FormMessage state={state} />}
    </form>
  );
}
