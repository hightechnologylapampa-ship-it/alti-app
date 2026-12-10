"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { Music2 } from "lucide-react";
import { addPlaylistTrack, type ActionState } from "@/lib/actions";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";

export function TrackForm({ loggedIn, restantes }: { loggedIn: boolean; restantes: number }) {
  const [state, action] = useActionState<ActionState, FormData>(addPlaylistTrack, null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.reset();
  }, [state]);

  if (!loggedIn) {
    return (
      <div className="text-center">
        <Music2 className="mx-auto size-9 text-mango" />
        <p className="mt-2 font-bold">Ingresá para sumar tus temas y votar</p>
        <p className="mt-1 text-sm text-muted">Tus 2 infaltables para manejar, directo a los parlantes de Alti.</p>
        <Link href="/ingresar?next=/playlist" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
          Ingresar
        </Link>
      </div>
    );
  }

  if (restantes <= 0 && !state?.ok) {
    return (
      <p className="text-center text-sm text-muted">
        Ya sumaste tus 2 temas de esta semana 🙌 El lunes podés sumar 2 más. Mientras tanto, ¡votá los de la comunidad!
      </p>
    );
  }

  return (
    <form ref={form} action={action} className="space-y-3">
      <input name="titulo" required maxLength={80} placeholder="Tema · ej: Rutas argentinas" className={inputCls} autoComplete="off" />
      <input name="artista" required maxLength={80} placeholder="Artista · ej: Los Gardelitos" className={inputCls} autoComplete="off" />
      <input name="link" inputMode="url" placeholder="Link de Spotify (opcional)" className={inputCls} autoComplete="off" />
      <SubmitButton>Sumar a la playlist 🎵</SubmitButton>
      <p className="text-center text-[11px] text-muted">Te quedan {restantes} {restantes === 1 ? "tema" : "temas"} esta semana</p>
      <FormMessage state={state} />
    </form>
  );
}
