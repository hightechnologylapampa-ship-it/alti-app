"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReview, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton } from "@/components/form-bits";

function StarInput({ name, label }: { name: string; label: string }) {
  const [v, setV] = useState(0);
  return (
    <fieldset className="flex items-center justify-between">
      <legend className="sr-only">{label}</legend>
      <span className="text-sm">{label}</span>
      <input type="hidden" name={name} value={v} />
      <span className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" onClick={() => setV(i)} aria-label={`${i} estrellas`} className="p-1">
            <Star className={`size-7 ${i <= v ? "fill-points text-points" : "text-line"}`} />
          </button>
        ))}
      </span>
    </fieldset>
  );
}

export function ReviewForm({ purchases }: { purchases: { code: string; claimed_at: string }[] }) {
  const [state, action] = useActionState<ActionState, FormData>(submitReview, null);
  if (state?.ok) return <p className="mt-4 rounded-2xl border border-ok/30 bg-ok/10 p-4 text-sm text-ok">{state.message}</p>;
  return (
    <form action={action} className="mt-4 space-y-3 rounded-2xl border border-brand/30 bg-brand/5 p-4">
      <p className="font-semibold">Contanos cómo te fue <span className="text-points">+30 pts</span></p>
      <select name="code" className="h-11 w-full rounded-xl border border-line bg-surface-2 px-3 text-sm">
        {purchases.map((p) => (
          <option key={p.code} value={p.code}>
            Compra {p.code} · {new Date(p.claimed_at).toLocaleDateString("es-AR")}
          </option>
        ))}
      </select>
      <StarInput name="rating_service" label="Atención" />
      <StarInput name="rating_product" label="Producto" />
      <textarea
        name="comment"
        maxLength={600}
        rows={3}
        placeholder="¿Qué compraste? ¿Cómo te atendieron? (opcional)"
        className="w-full rounded-xl border border-line bg-surface-2 p-3 text-base outline-none focus:border-brand"
      />
      <SubmitButton>Publicar reseña</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
