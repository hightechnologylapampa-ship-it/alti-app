"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Siren } from "lucide-react";
import { preguntarAuxilio, type ActionState } from "@/lib/actions";
import { PREGUNTA_MAX, PREGUNTAS_EJEMPLO } from "@/lib/rincon";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";

export function PreguntaForm({ loggedIn }: { loggedIn: boolean }) {
  const [state, action] = useActionState<ActionState, FormData>(preguntarAuxilio, null);
  const [texto, setTexto] = useState("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.ok) return;
    form.current?.reset();
    const t = setTimeout(() => setTexto(""), 0);
    return () => clearTimeout(t);
  }, [state]);

  if (!loggedIn) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-4 text-center">
        <p className="font-bold">¿Te quedaste sin algo en la ruta?</p>
        <p className="mt-1 text-sm text-muted">Ingresá y preguntale a los vecinos de General Acha.</p>
        <Link href="/ingresar?next=/rincon%23auxilio" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
          Ingresar y preguntar
        </Link>
      </div>
    );
  }

  return (
    <form ref={form} action={action} className="rounded-2xl border border-line bg-surface p-4">
      <p className="font-bold">Lanzá tu consulta</p>
      <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 text-xs [scrollbar-width:none]">
        {PREGUNTAS_EJEMPLO.map((q) => (
          <button key={q} type="button" onClick={() => setTexto(q)} className="shrink-0 rounded-full border border-line px-3 py-1.5 text-muted active:scale-95">
            {q}
          </button>
        ))}
      </div>
      <textarea
        name="texto"
        required
        minLength={5}
        maxLength={PREGUNTA_MAX}
        rows={3}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="¿Qué necesitás? Contalo corto y claro."
        className={`${inputCls} mt-2 h-auto py-3`}
      />
      <p className={`text-right text-[11px] ${texto.length > PREGUNTA_MAX - 20 ? "text-mango" : "text-muted"}`}>{texto.length}/{PREGUNTA_MAX}</p>
      <label className="mt-1 flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-2 p-3 has-checked:border-danger/60 has-checked:bg-danger/10">
        <input type="checkbox" name="urgente" className="mt-0.5 size-5 accent-[#f87171]" />
        <span className="text-sm">
          <span className="flex items-center gap-1.5 font-bold"><Siren className="size-4 text-danger" /> Es urgente</span>
          <span className="text-xs text-muted">Les mandamos un aviso al celular a los vecinos de Acha.</span>
        </span>
      </label>
      <SubmitButton className="mt-3">Pedir una mano</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
