"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageCircleReply, Siren } from "lucide-react";
import { resolverAuxilio, responderAuxilio, type ActionState } from "@/lib/actions";
import { RESPUESTA_MAX, type Pregunta } from "@/lib/rincon";
import { Hace } from "@/app/pasaporte/hace";
import { FormMessage, SubmitButton, inputCls } from "@/components/form-bits";

function Avatar({ nombre, local }: { nombre: string; local: boolean }) {
  return (
    <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${local ? "bg-[#a3c26b]/25 text-[#c5e08f]" : "bg-brand/25 text-brand"}`}>
      {nombre?.[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

function LocalBadge() {
  return <span className="rounded-full bg-[#a3c26b]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#c5e08f]">🏠 Vecino de Acha</span>;
}

export function AuxilioList({ preguntas, userId, isLocal, archivo = false }: { preguntas: Pregunta[]; userId: string | null; isLocal: boolean; archivo?: boolean }) {
  return (
    <ul className="space-y-3">
      {preguntas.map((q) => (
        <PreguntaCard key={q.id} q={q} userId={userId} isLocal={isLocal} archivo={archivo} />
      ))}
    </ul>
  );
}

function PreguntaCard({ q, userId, isLocal, archivo }: { q: Pregunta; userId: string | null; isLocal: boolean; archivo: boolean }) {
  const mia = !!userId && q.author_id === userId;
  const sinRespuesta = q.respuestas.length === 0;
  const borde = archivo ? "border-line" : q.urgente && sinRespuesta ? "border-danger/60" : sinRespuesta ? "border-mango/50" : "border-line";

  return (
    <li id={`pregunta-${q.id}`} className={`scroll-mt-4 rounded-2xl border bg-surface p-4 ${borde}`}>
      <div className="flex items-start gap-2.5">
        <Avatar nombre={q.display_name} local={q.is_local} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted">
            <span className="font-bold text-ink">{q.display_name}</span>
            {q.is_local ? <LocalBadge /> : <span>🚗 Viajero</span>}
            <span>· <Hace iso={q.created_at} /></span>
          </p>
          <div className="mt-1.5 rounded-2xl rounded-tl-sm bg-surface-2 px-3 py-2 text-[15px] leading-snug">{q.texto}</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {q.resuelta ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-ok/15 px-2 py-0.5 text-[11px] font-bold text-ok"><CheckCircle2 className="size-3" /> Resuelta</span>
            ) : archivo ? (
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-muted">Cerrada por antigüedad</span>
            ) : (
              <>
                {q.urgente && <span className="inline-flex items-center gap-1 rounded-full bg-danger/15 px-2 py-0.5 text-[11px] font-bold text-danger"><Siren className="size-3" /> Urgente</span>}
                {sinRespuesta && <span className="rounded-full bg-mango/15 px-2 py-0.5 text-[11px] font-bold text-mango">Esperando una mano</span>}
              </>
            )}
          </div>
        </div>
      </div>

      {q.respuestas.length > 0 && (
        <ul className="mt-3 ml-4 space-y-2.5 border-l-2 border-line pl-3">
          {q.respuestas.map((r) => (
            <li key={r.id} className="flex items-start gap-2">
              <Avatar nombre={r.display_name} local={r.is_local} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted">
                  <span className="font-bold text-ink">{r.display_name}</span>
                  {r.is_local && <LocalBadge />}
                  {r.author_id === q.author_id && <span className="text-mango">(preguntó)</span>}
                  <span>· <Hace iso={r.created_at} /></span>
                </p>
                <p className={`mt-1 rounded-2xl rounded-tl-sm px-3 py-2 text-sm leading-snug ${r.is_local ? "bg-[#a3c26b]/10" : "bg-surface-2/70"}`}>{r.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!q.resuelta && !archivo && (
        <Acciones preguntaId={q.id} mia={mia} loggedIn={!!userId} isLocal={isLocal} hayRespuestas={!sinRespuesta} />
      )}
    </li>
  );
}

function Acciones({ preguntaId, mia, loggedIn, isLocal, hayRespuestas }: { preguntaId: number; mia: boolean; loggedIn: boolean; isLocal: boolean; hayRespuestas: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [state, action] = useActionState<ActionState, FormData>(responderAuxilio, null);
  const [texto, setTexto] = useState("");
  const [resolviendo, startResolver] = useTransition();
  const [msg, setMsg] = useState<ActionState>(null);

  useEffect(() => {
    if (!state?.ok) return;
    const t = setTimeout(() => { setTexto(""); setAbierto(false); }, 0);
    return () => clearTimeout(t);
  }, [state]);

  if (!loggedIn) {
    return (
      <Link href="/ingresar?next=/rincon%23auxilio" className="mt-3 flex h-10 items-center justify-center gap-1.5 rounded-xl bg-surface-2 text-sm font-bold">
        <MessageCircleReply className="size-4 text-mango" /> Ingresar para responder
      </Link>
    );
  }

  return (
    <div className="mt-3">
      {abierto ? (
        <form action={action} className="space-y-2">
          <input type="hidden" name="pregunta_id" value={preguntaId} />
          <textarea
            name="texto"
            required
            maxLength={RESPUESTA_MAX}
            rows={2}
            autoFocus
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={mia ? "Agregá un dato o agradecé…" : "Tu respuesta corta y concreta"}
            className={`${inputCls} h-auto py-2.5 text-sm`}
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => setAbierto(false)} className="h-11 rounded-xl border border-line px-4 text-sm">Cancelar</button>
            <SubmitButton className="h-11 flex-1">Responder</SubmitButton>
          </div>
        </form>
      ) : (
        <div className="flex gap-2 text-sm font-bold">
          <button type="button" onClick={() => setAbierto(true)} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-surface-2 active:scale-[0.98]">
            <MessageCircleReply className="size-4 text-mango" /> {mia ? "Agregar" : isLocal ? "Dar una mano" : "Responder"}
          </button>
          {mia && hayRespuestas && (
            <button
              type="button"
              disabled={resolviendo}
              onClick={() => startResolver(async () => setMsg(await resolverAuxilio(preguntaId)))}
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-ok/15 text-ok active:scale-[0.98] disabled:opacity-60"
            >
              {resolviendo ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />} ¡Resuelto!
            </button>
          )}
        </div>
      )}
      <FormMessage state={msg ?? state} />
    </div>
  );
}
