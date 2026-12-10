"use client";

import { useActionState } from "react";
import { canjearCupon, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton } from "@/components/form-bits";

export function CanjearCuponForm({ token, pct }: { token: string; pct: number }) {
  const [state, action] = useActionState<ActionState, FormData>(canjearCupon, null);
  if (state?.ok) {
    return <p role="status" className="rounded-2xl bg-ok/15 p-4 text-center font-bold text-ok">{state.message}</p>;
  }
  return (
    <form action={action}>
      <input type="hidden" name="token" value={token} />
      <SubmitButton>Confirmar canje · {pct}% off</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
