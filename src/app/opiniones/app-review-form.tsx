"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { guardarResenaApp, type ActionState } from "@/lib/actions";
import { APP_REVIEW_MAX } from "@/lib/app-reviews";
import { FormMessage, SubmitButton } from "@/components/form-bits";

const ETIQUETAS = ["", "Mala", "Regular", "Buena", "Muy buena", "Excelente"];

type Existente = { rating: number; comment: string; created_at: string } | null;

export function AppReviewForm({ nombre, existente }: { nombre: string; existente: Existente }) {
  const [state, action] = useActionState<ActionState, FormData>(guardarResenaApp, null);
  const [rating, setRating] = useState(existente?.rating ?? 0);
  const [comment, setComment] = useState(existente?.comment ?? "");
  const editando = !!existente || !!state?.ok;

  return (
    <form action={action} className="mt-4 space-y-3 rounded-2xl border border-brand/30 bg-brand/5 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-bold">{editando ? "Tu reseña" : "Calificá la app"}</p>
        <p className="truncate text-xs text-muted">
          Publicás como <span className="font-bold text-ink">{nombre}</span>
        </p>
      </div>

      <fieldset>
        <legend className="sr-only">Calificación de 1 a 5 estrellas</legend>
        <input type="hidden" name="rating" value={rating} />
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setRating(i)}
              aria-label={`${i} ${i === 1 ? "estrella" : "estrellas"}`}
              aria-pressed={i === rating}
              className="p-1"
            >
              <Star className={`size-8 transition ${i <= rating ? "fill-mango text-mango" : "text-line"}`} />
            </button>
          ))}
          <span className="ml-2 text-sm font-medium text-muted">{ETIQUETAS[rating]}</span>
        </div>
      </fieldset>

      <div>
        <textarea
          name="comment"
          required
          minLength={3}
          maxLength={APP_REVIEW_MAX}
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="¿Qué te gustó? ¿Qué le falta a la app?"
          className="w-full rounded-xl border border-line bg-surface-2 p-3 text-base outline-none focus:border-brand"
        />
        <p className="text-right text-[11px] text-muted">{comment.length}/{APP_REVIEW_MAX}</p>
      </div>

      <SubmitButton>{editando ? "Guardar cambios" : "Publicar reseña"}</SubmitButton>
      <FormMessage state={state} />
      {existente && (
        <p className="text-center text-[11px] text-muted">
          La dejaste el {new Date(existente.created_at).toLocaleDateString("es-AR")}. Podés editarla cuando quieras.
        </p>
      )}
    </form>
  );
}
