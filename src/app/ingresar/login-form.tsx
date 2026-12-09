"use client";

import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { signInWithEmail, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState<ActionState, FormData>(signInWithEmail, null);
  if (state?.ok) {
    return (
      <div className="rounded-2xl border border-ok/30 bg-ok/10 p-5 text-center">
        <MailCheck className="mx-auto size-10 text-ok" />
        <p className="mt-3 text-sm">{state.message}</p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="next" value={next} />
      <input name="email" type="email" inputMode="email" autoComplete="email" required placeholder="tu@email.com" className={inputCls} />
      <SubmitButton>Enviarme el enlace</SubmitButton>
      <FormMessage state={state} />
      <p className="text-center text-xs text-muted">Al ingresar sumás 50 puntos de bienvenida.</p>
    </form>
  );
}
