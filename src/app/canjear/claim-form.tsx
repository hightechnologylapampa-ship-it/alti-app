"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PartyPopper } from "lucide-react";
import { claimPurchase, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";

export function ClaimForm({ initialCode }: { initialCode: string }) {
  const [state, action] = useActionState<ActionState, FormData>(claimPurchase, null);
  if (state?.ok) {
    return (
      <div className="rounded-2xl border border-ok/30 bg-ok/10 p-5 text-center">
        <PartyPopper className="mx-auto size-10 text-points" />
        <p className="mt-3 text-3xl font-black text-points">+{state.data?.points}</p>
        <p className="mt-1 text-sm">{state.message}</p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-semibold">
          <Link href="/resenas" className="rounded-xl bg-surface-2 py-3">Dejar reseña</Link>
          <Link href="/puntos" className="rounded-xl bg-surface-2 py-3">Ver mis puntos</Link>
        </div>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-3">
      <input
        name="code"
        defaultValue={initialCode}
        placeholder="Ej: AB12CD34"
        autoCapitalize="characters"
        autoComplete="off"
        className={`${inputCls} text-center font-mono text-xl tracking-[0.3em] uppercase`}
      />
      <SubmitButton>Sumar puntos</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
