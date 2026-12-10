"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { togglePlaylistVote } from "@/lib/actions";

export function VoteButton({ trackId, votos, votado, propio, loggedIn }: {
  trackId: number; votos: number; votado: boolean; propio: boolean; loggedIn: boolean;
}) {
  const router = useRouter();
  const [state, flip] = useOptimistic({ votos, votado }, (s) => ({ votado: !s.votado, votos: s.votos + (s.votado ? -1 : 1) }));
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  if (propio) {
    return (
      <span className="flex w-14 shrink-0 flex-col items-center text-[11px] text-muted">
        <span className="text-base font-bold text-ink">{votos}</span> tu tema
      </span>
    );
  }

  return (
    <div className="flex w-14 shrink-0 flex-col items-center">
      <button
        type="button"
        disabled={pending}
        aria-pressed={state.votado}
        aria-label={state.votado ? "Quitar voto" : "Votar este tema"}
        onClick={() => {
          if (!loggedIn) return router.push("/ingresar?next=/playlist");
          start(async () => {
            flip(null);
            const r = await togglePlaylistVote(trackId);
            setMsg(r && !r.ok ? r.message : "");
          });
        }}
        className={`flex h-12 w-14 flex-col items-center justify-center rounded-xl text-xs font-bold transition active:scale-95 ${
          state.votado ? "bg-mango text-black" : "bg-surface-2 text-ink"
        }`}
      >
        <Heart className={`size-4 ${state.votado ? "fill-black" : "text-mango"}`} />
        {state.votos}
      </button>
      {msg && <span role="status" className="mt-1 text-center text-[10px] leading-tight text-danger">{msg}</span>}
    </div>
  );
}
