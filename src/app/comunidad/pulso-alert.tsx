"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Check, CircleCheck, Clock, ThumbsUp } from "lucide-react";
import { resolveRouteAlert, voteRouteAlert } from "@/lib/actions";
import { ALERT_KIND, pulsoRankFor } from "@/lib/pulso";
import type { RouteAlert } from "@/lib/types";

function ago(iso: string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (min < 1) return "recién";
  if (min < 60) return `hace ${min} min`;
  return `hace ${Math.floor(min / 60)} h ${min % 60 ? `${min % 60} min` : ""}`.trim();
}
function left(iso: string) {
  const min = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60_000));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60 ? `${min % 60} min` : ""}`.trim();
}

/** Peso visual según confirmaciones: sin confirmar < confirmada < muy confirmada. */
function weight(n: number) {
  if (n >= 3) return { card: "border-mango bg-mango/10", tag: "bg-mango text-black", label: `Confirmada ×${n}` };
  if (n >= 1) return { card: "border-mango/40 bg-surface", tag: "bg-mango/20 text-mango", label: `Confirmada ×${n}` };
  return { card: "border-line bg-surface/70", tag: "bg-surface-2 text-muted", label: "Sin confirmar" };
}

export function PulsoAlertCard({
  alert,
  loggedIn,
  meId = null,
  next = "/comunidad",
  anchor = false,
}: {
  alert: RouteAlert;
  loggedIn: boolean;
  /** Usuario actual: si es el autor, ve "Ya se resolvió" en lugar de votar. */
  meId?: string | null;
  next?: string;
  /** Agrega id="alerta-N" para poder saltar a la tarjeta desde el mapa de /ruta. */
  anchor?: boolean;
}) {
  const [voted, setVoted] = useState<"sigue" | "ya_no" | null>(null);
  const [resolved, setResolved] = useState(false);
  const mine = !!meId && alert.user_id === meId;
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const k = ALERT_KIND[alert.kind];
  const confirmations = alert.confirmations + (voted === "sigue" ? 1 : 0);
  const w = weight(confirmations);
  const rank = pulsoRankFor(alert.author?.pulso_validados ?? 0).current.name;

  const vote = (v: "sigue" | "ya_no") =>
    start(async () => {
      setVoted(v);
      const r = await voteRouteAlert(alert.id, v);
      if (!r?.ok) setVoted(null);
      setMsg(r ? { ok: r.ok, text: r.message } : null);
    });

  const resolve = () =>
    start(async () => {
      const r = await resolveRouteAlert(alert.id);
      if (r?.ok) setResolved(true);
      setMsg(r ? { ok: r.ok, text: r.message } : null);
    });

  return (
    <li id={anchor ? `alerta-${alert.id}` : undefined} className={`scroll-mt-20 rounded-2xl border p-3 transition ${w.card} ${pending ? "opacity-70" : ""}`}>
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-black/50 text-2xl" aria-hidden>
          {k.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="font-bold">{k.label}</p>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${w.tag}`}>{w.label}</span>
          </div>
          <p className="text-sm text-ink/90">
            {alert.tramo}
            {alert.km != null && <span className="ml-1 font-bold text-mango">· km {alert.km}</span>}
          </p>
          {alert.note && <p className="mt-0.5 text-sm text-muted">“{alert.note}”</p>}
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-muted" suppressHydrationWarning>
            <span>{alert.author?.display_name ?? "Viajero"} · {rank}</span>
            <span>{ago(alert.created_at)}</span>
            <span className="inline-flex items-center gap-0.5">
              <Clock className="size-3" /> vence en {left(alert.expires_at)}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-2.5 flex gap-2">
        {mine ? (
          <button
            onClick={resolve}
            disabled={pending || resolved}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border text-sm font-bold transition active:scale-95 ${
              resolved ? "border-ok/50 text-ok" : "border-mango/60 text-mango disabled:opacity-60"
            }`}
          >
            <CircleCheck className="size-4" /> {resolved ? "Resuelta" : "Ya se resolvió"}
          </button>
        ) : loggedIn ? (
          <>
            <button
              onClick={() => vote("sigue")}
              disabled={pending || voted !== null}
              className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition active:scale-95 disabled:cursor-default ${
                voted === "sigue" ? "bg-ok/20 text-ok" : "bg-mango text-black disabled:opacity-60"
              }`}
            >
              {voted === "sigue" ? <Check className="size-4" /> : <ThumbsUp className="size-4" />}
              {voted === "sigue" ? "¡Gracias!" : "Sigue así · Útil"}
            </button>
            <button
              onClick={() => vote("ya_no")}
              disabled={pending || voted !== null}
              className={`h-10 rounded-xl border px-3 text-sm transition active:scale-95 ${
                voted === "ya_no" ? "border-ok/50 text-ok" : "border-line text-muted disabled:opacity-60"
              }`}
            >
              {voted === "ya_no" ? "Anotado" : "Ya no está"}
            </button>
          </>
        ) : (
          <Link
            href={`/ingresar?next=${next}`}
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-mango/40 text-sm font-bold text-mango"
          >
            <ThumbsUp className="size-4" /> Ingresá para confirmar
          </Link>
        )}
      </div>
      {msg && <p role="status" className={`mt-2 text-xs ${msg.ok ? "text-ok" : "text-danger"}`}>{msg.text}</p>}
    </li>
  );
}
