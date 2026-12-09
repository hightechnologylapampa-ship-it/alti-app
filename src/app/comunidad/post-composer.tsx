"use client";

import { useActionState, useRef } from "react";
import { createPost, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton } from "@/components/form-bits";

export function PostComposer() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState<ActionState, FormData>(async (prev, fd) => {
    const r = await createPost(prev, fd);
    if (r?.ok) formRef.current?.reset();
    return r;
  }, null);
  return (
    <form ref={formRef} action={action} className="space-y-3 rounded-2xl border border-line bg-surface/90 p-4">
      <div className="flex gap-2 text-xs">
        {[
          ["ruta", "Estado de ruta"],
          ["tip", "Tip"],
          ["pregunta", "Pregunta"],
        ].map(([v, l], i) => (
          <label key={v} className="cursor-pointer">
            <input type="radio" name="kind" value={v} defaultChecked={i === 0} className="peer sr-only" />
            <span className="block rounded-full border border-line px-3 py-1.5 text-muted peer-checked:border-brand peer-checked:bg-brand/15 peer-checked:text-brand">
              {l}
            </span>
          </label>
        ))}
      </div>
      <textarea
        name="body"
        required
        minLength={3}
        maxLength={400}
        rows={2}
        placeholder="¿Cómo está la ruta? ¿Un dato útil para otros viajeros?"
        className="w-full rounded-xl border border-line bg-surface-2 p-3 text-base outline-none focus:border-brand"
      />
      <SubmitButton className="h-11">Publicar · +5 pts</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
