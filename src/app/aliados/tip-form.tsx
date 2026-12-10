"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { createRouteTip, type ActionState } from "@/lib/actions";
import { TIP_CATEGORIAS, TIP_MAX, TIP_CATEGORIA, type TipCategoria } from "@/lib/playlist";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";

export function TipForm({ loggedIn }: { loggedIn: boolean }) {
  const [state, action] = useActionState<ActionState, FormData>(createRouteTip, null);
  const [categoria, setCategoria] = useState<TipCategoria>("comida");
  const [estrellas, setEstrellas] = useState(0);
  const [texto, setTexto] = useState("");
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.ok) return;
    form.current?.reset();
    const t = setTimeout(() => { setTexto(""); setEstrellas(0); }, 0);
    return () => clearTimeout(t);
  }, [state]);

  if (!loggedIn) {
    return (
      <div className="text-center">
        <p className="font-bold">¿Conocés un buen lugar en la zona?</p>
        <p className="mt-1 text-sm text-muted">Ingresá y pasale el dato a los que vienen en camino.</p>
        <Link href="/ingresar?next=/aliados%23tips" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
          Ingresar y dejar un tip
        </Link>
      </div>
    );
  }

  return (
    <form ref={form} action={action} className="space-y-3">
      <p className="font-bold">Dejá tu tip</p>
      <fieldset>
        <legend className="sr-only">Categoría</legend>
        <div className="flex flex-wrap gap-2">
          {TIP_CATEGORIAS.map((c) => (
            <label key={c.id} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${categoria === c.id ? "border-mango bg-mango/15 text-ink" : "border-line text-muted"}`}>
              <input type="radio" name="categoria" value={c.id} checked={categoria === c.id} onChange={() => setCategoria(c.id)} className="sr-only" />
              {c.emoji} {c.nombre}
            </label>
          ))}
        </div>
      </fieldset>
      <input name="lugar" required minLength={2} maxLength={80} placeholder={TIP_CATEGORIA[categoria].ejemplo} className={inputCls} autoComplete="off" />
      <div>
        <textarea
          name="texto"
          required
          maxLength={TIP_MAX}
          rows={3}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Contalo como se lo dirías a un amigo: qué pedir, a qué hora conviene ir…"
          className={`${inputCls} h-auto py-3`}
        />
        <p className={`text-right text-[11px] ${texto.length > TIP_MAX - 20 ? "text-mango" : "text-muted"}`}>{texto.length}/{TIP_MAX}</p>
      </div>
      <fieldset className="flex items-center gap-3">
        <legend className="sr-only">Calificación</legend>
        <span className="text-sm text-muted">Tu calificación</span>
        <span className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-0.5" aria-label={`${n} estrellas`}>
              <input type="radio" name="estrellas" value={n} required checked={estrellas === n} onChange={() => setEstrellas(n)} className="sr-only" />
              <Star className={`size-7 ${n <= estrellas ? "fill-mango text-mango" : "text-cloud/50"}`} />
            </label>
          ))}
        </span>
      </fieldset>
      <SubmitButton>Publicar tip</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
