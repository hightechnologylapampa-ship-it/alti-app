"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { signInWithEmail, verifyEmailCode, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";
import { GoogleButton } from "./google-button";

export function LoginForm({ next, error, google }: { next: string; error?: string; google: boolean }) {
  const [sent, send] = useActionState<ActionState, FormData>(signInWithEmail, null);
  const [verified, verify] = useActionState<ActionState, FormData>(verifyEmailCode, null);
  const [restart, setRestart] = useState(0);
  const email = sent?.ok && typeof sent.data?.email === "string" ? sent.data.email : null;

  if (email && restart === 0) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-ok/30 bg-ok/10 p-4 text-center">
          <MailCheck className="mx-auto size-9 text-ok" />
          <p className="mt-2 text-sm">
            Te mandamos un código a <b className="break-all">{email}</b>.
          </p>
          <p className="mt-1 text-xs text-muted">Puede tardar un minuto. Revisá también Spam o Promociones.</p>
        </div>
        <form action={verify} className="space-y-3">
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="next" value={next} />
          <label htmlFor="token" className="block text-sm font-semibold">
            Código de verificación
          </label>
          <input
            id="token"
            name="token"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]{6,10}"
            maxLength={10}
            required
            autoFocus
            placeholder="123456"
            className={`${inputCls} text-center font-mono text-2xl tracking-[0.4em]`}
          />
          <SubmitButton>Entrar</SubmitButton>
          <FormMessage state={verified} />
        </form>
        <button
          type="button"
          onClick={() => setRestart(1)}
          className="w-full text-center text-xs text-muted underline underline-offset-4"
        >
          ¿No llegó o te equivocaste de email? Pedir otro código
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {google && (
        <>
          <GoogleButton next={next} />
          {error === "google" && !sent && (
            <p role="status" className="text-sm text-danger">
              No se completó el ingreso con Google. Probá de nuevo o pedí un código por email.
            </p>
          )}
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" />
            o con un código por email
            <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}
      <form action={(fd) => { setRestart(0); send(fd); }} className="space-y-3">
        <input type="hidden" name="next" value={next} />
        <input name="email" type="email" inputMode="email" autoComplete="email" required placeholder="tu@email.com" defaultValue={email ?? undefined} className={inputCls} />
        <SubmitButton variant={google ? "secondary" : "primary"}>Enviarme el código</SubmitButton>
        <FormMessage state={sent?.ok ? null : sent} />
        {error === "link" && !sent && (
          <p role="status" className="text-sm text-danger">
            El enlace no se pudo abrir en este navegador. {google ? "Entrá con Google o pedí" : "Pedí"} un código nuevo y escribilo acá.
          </p>
        )}
        <p className="text-center text-xs text-muted">
          Al ingresar sumás 50 puntos de bienvenida y aceptás la{" "}
          <Link href="/privacidad" className="underline underline-offset-4">política de privacidad</Link>.
        </p>
      </form>
    </div>
  );
}
