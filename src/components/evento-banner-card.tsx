"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { EVENTO_COLOR, PUNTOS_EXACTO, eventoVisible, faseEvento, horaEvento, type Evento } from "@/lib/eventos";
import { useNow } from "@/lib/use-now";

function faltan(ms: number) {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  return h < 24 ? `${h} h ${min % 60} min` : `${Math.floor(h / 24)} d ${h % 24} h`;
}

/** Tarjeta del evento: previa (prode abierto + cuenta regresiva), EN VIVO (marcador) o final. */
export function EventoBannerCard({ eventos, className = "" }: { eventos: Evento[]; className?: string }) {
  const now = useNow(15_000);
  if (!now) return null; // la fase depende de la hora del celular: se dibuja al montar
  const e = eventos.find((x) => eventoVisible(x, now));
  if (!e) return null;

  const fase = faseEvento(e, now);
  const color = e.color ?? EVENTO_COLOR;
  const hayMarcador = e.goles_local !== null && e.goles_visitante !== null;

  return (
    <Link
      href="/evento"
      style={{ "--ev": color } as React.CSSProperties}
      className={`relative block overflow-hidden rounded-2xl border border-[var(--ev)]/60 bg-zeus p-4 transition active:scale-[0.99] ${className}`}
    >
      <span className="pointer-events-none absolute -top-12 -left-10 size-36 rounded-full bg-[var(--ev)]/30 blur-3xl" />
      <span className="pointer-events-none absolute -right-10 -bottom-12 size-32 rounded-full bg-[var(--ev)]/15 blur-3xl" />

      <div className="relative flex items-center gap-2 text-[11px] font-bold tracking-widest uppercase">
        {fase === "en_vivo" ? (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--ev)] px-2 py-0.5 text-white">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-white" />
            </span>
            En vivo
          </span>
        ) : fase === "final" ? (
          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-cloud">Terminó</span>
        ) : (
          <span className="shrink-0 rounded-full bg-[var(--ev)]/20 px-2 py-0.5 whitespace-nowrap text-white">{horaEvento(e.empieza)}</span>
        )}
        {e.subtitulo && <span className="truncate text-cloud">{e.subtitulo}</span>}
      </div>

      <div className="relative mt-3 flex items-center gap-3">
        <span className="text-3xl leading-none" aria-hidden>{e.emoji ?? "⚽"}</span>
        <div className="min-w-0 flex-1">
          {fase !== "previa" && hayMarcador ? (
            <p className="flex items-baseline gap-2 text-lg font-bold leading-tight">
              <span className="truncate">{e.local}</span>
              <span className="shrink-0 rounded-lg bg-black px-2 py-0.5 font-mono text-xl tabular-nums">
                {e.goles_local} - {e.goles_visitante}
              </span>
              <span className="truncate">{e.visitante}</span>
            </p>
          ) : (
            <p className="text-lg leading-tight font-bold">{e.titulo}</p>
          )}
          <p className="mt-0.5 text-sm text-muted">
            {fase === "previa"
              ? e.prode
                ? `Hacé tu prode gratis · hasta ${PUNTOS_EXACTO} pts · cierra en ${faltan(new Date(e.empieza).getTime() - now)}`
                : `Empieza en ${faltan(new Date(e.empieza).getTime() - now)}`
              : fase === "en_vivo"
                ? `${e.estado_texto ? `${e.estado_texto} · ` : ""}Tocá para seguir las incidencias`
                : e.prode
                  ? "Mirá cómo salió el prode"
                  : "Resultado final"}
          </p>
        </div>
        <ChevronRight className="size-5 shrink-0 text-[var(--ev)]" />
      </div>
    </Link>
  );
}
