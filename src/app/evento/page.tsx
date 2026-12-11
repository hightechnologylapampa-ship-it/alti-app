import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ExternalLink, Trophy } from "lucide-react";
import { getEventos, getProdeResumen, getProdeTabla } from "@/lib/data";
import { getCurrentProfile, getMiPrediccion } from "@/lib/auth";
import { isDemo } from "@/lib/supabase/env";
import { EVENTO_COLOR, PUNTOS_EXACTO, PUNTOS_GANADOR, eventoVisible, faseEvento, horaEvento, type Evento } from "@/lib/eventos";
import { Card, DemoNotice, PageHeader, Skeleton } from "@/components/ui";
import { AutoRefresh } from "../comunidad/auto-refresh";
import { ProdeForm } from "./prode-form";

export const metadata: Metadata = {
  title: "Evento en vivo y Prode",
  description: "Seguí el partido en vivo y jugá el prode de la comunidad Alti. Gratis y sin apuestas: sumás Alti Puntos.",
};

export default function EventoPage() {
  return (
    <>
      <PageHeader eyebrow="Partidos · Comunidad Alti" title="Evento y Prode">
        Seguí el partido y jugá el prode. Es gratis y sin apuestas: si acertás, sumás Alti Puntos.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Contenido />
      </Suspense>
    </>
  );
}

/** Hora del servidor al armar la página (va después de connection(), así no se prerenderiza). */
function ahora() {
  return Date.now();
}

/** Elige el evento a mostrar: el que está en Inicio ahora; si no, el próximo; si no, el último. */
function elegir(eventos: Evento[], now: number) {
  return (
    eventos.find((e) => eventoVisible(e, now)) ??
    eventos.find((e) => new Date(e.empieza).getTime() > now) ??
    eventos.at(-1) ??
    null
  );
}

async function Contenido() {
  await connection(); // el estado (previa / en vivo / final) depende de la hora: se arma al pedirlo
  const eventos = await getEventos();
  const now = ahora();
  const e = elegir(eventos, now);
  if (!e) {
    return (
      <Card className="text-center text-sm text-muted">
        <p className="text-3xl">⚽</p>
        <p className="mt-2 font-bold text-ink">No hay eventos por ahora</p>
        <p className="mt-1">Cuando haya un partido importante lo vas a ver acá y en Inicio, con su prode.</p>
      </Card>
    );
  }
  const fase = faseEvento(e, now);
  return (
    <>
      {fase !== "final" && <AutoRefresh seconds={30} />}
      <Marcador e={e} fase={fase} />
      {e.prode && (
        <>
          <Suspense fallback={<Skeleton className="mt-4 h-56" />}>
            <MiProde e={e} abierto={fase === "previa"} />
          </Suspense>
          <Tabla e={e} />
          <Reglas />
        </>
      )}
    </>
  );
}

function Marcador({ e, fase }: { e: Evento; fase: ReturnType<typeof faseEvento> }) {
  const color = e.color ?? EVENTO_COLOR;
  const hayMarcador = e.goles_local !== null && e.goles_visitante !== null;
  return (
    <section
      style={{ "--ev": color } as React.CSSProperties}
      className="relative overflow-hidden rounded-3xl border border-[var(--ev)]/60 bg-zeus p-5 text-center"
    >
      <span className="pointer-events-none absolute -top-16 left-1/2 size-56 -translate-x-1/2 rounded-full bg-[var(--ev)]/25 blur-3xl" />
      <div className="relative flex items-center justify-center gap-2 text-[11px] font-bold tracking-widest uppercase">
        {fase === "en_vivo" ? (
          <span className="flex items-center gap-1.5 rounded-full bg-[var(--ev)] px-2.5 py-1 text-white">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-white" />
            </span>
            En vivo{e.estado_texto ? ` · ${e.estado_texto}` : ""}
          </span>
        ) : fase === "final" ? (
          <span className="rounded-full bg-surface-2 px-2.5 py-1 text-cloud">Final</span>
        ) : (
          <span className="rounded-full bg-[var(--ev)]/20 px-2.5 py-1">{horaEvento(e.empieza)} hs</span>
        )}
      </div>
      {e.subtitulo && <p className="relative mt-2 text-sm text-cloud">{e.subtitulo}</p>}

      <div className="relative mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <p className="text-lg leading-tight font-bold">{e.local}</p>
        <p className="rounded-2xl bg-black px-4 py-2 font-mono text-4xl font-bold tabular-nums">
          {hayMarcador && fase !== "previa" ? `${e.goles_local}-${e.goles_visitante}` : (e.emoji ?? "⚽")}
        </p>
        <p className="text-lg leading-tight font-bold">{e.visitante}</p>
      </div>
      {fase === "en_vivo" && (
        <p className="relative mt-3 text-[11px] text-muted">Marcador cargado por el equipo de Alti · se actualiza solo</p>
      )}

      {e.link_url && (
        <a
          href={e.link_url}
          target="_blank"
          rel="noopener"
          className="relative mt-4 flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--ev)] font-bold text-white transition active:scale-[0.98]"
        >
          {e.link_texto ?? "Seguir minuto a minuto"} <ExternalLink className="size-4" />
        </a>
      )}
    </section>
  );
}

async function MiProde({ e, abierto }: { e: Evento; abierto: boolean }) {
  const profile = await getCurrentProfile();
  if (!profile) {
    return (
      <Card className="mt-4 border-mango/40 text-sm">
        <p className="font-bold">{abierto ? "Jugá el prode" : "El prode ya cerró"}</p>
        <p className="mt-1 text-muted">
          {abierto
            ? `Adiviná el resultado y sumá hasta ${PUNTOS_EXACTO} Alti Puntos. Sólo necesitás ingresar con tu cuenta.`
            : "Ingresá para ver tu predicción y tus puntos."}
        </p>
        <Link href="/ingresar?next=/evento" className="mt-3 flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
          Ingresar
        </Link>
      </Card>
    );
  }
  const mia = await getMiPrediccion(e.id);
  if (abierto) {
    return <ProdeForm eventoId={e.id} local={e.local} visitante={e.visitante} empieza={e.empieza} existente={mia} />;
  }
  return (
    <Card className="mt-4 flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mango/15 text-mango">
        <Trophy className="size-5" />
      </span>
      {mia ? (
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-bold">
            Tu prode: {e.local} {mia.goles_local} - {mia.goles_visitante} {e.visitante}
          </p>
          <p className="text-muted">
            {mia.puntos === null
              ? "El prode cerró. Los puntos se reparten al terminar."
              : mia.puntos > 0
                ? `¡Sumaste ${mia.puntos} Alti Puntos!`
                : "Esta vez no hubo suerte. ¡Al próximo!"}
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted">No jugaste este prode. El próximo evento te esperamos.</p>
      )}
    </Card>
  );
}

async function Tabla({ e }: { e: Evento }) {
  const [filas, res] = await Promise.all([getProdeTabla(e.id), getProdeResumen(e.id)]);
  const pct = (n: number) => (res.total ? Math.round((n * 100) / res.total) : 0);
  const repartido = filas.some((f) => f.puntos !== null);
  return (
    <section className="mt-6" aria-labelledby="prode-tabla">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="prode-tabla" className="text-base font-bold">Prode de la comunidad</h2>
        <span className="text-xs text-muted">{res.total} {res.total === 1 ? "jugador" : "jugadores"}</span>
      </div>

      {res.total > 0 && (
        <Card className="mb-3 text-xs">
          <div className="flex h-3 overflow-hidden rounded-full bg-surface-2">
            <span className="bg-mango" style={{ width: `${pct(res.gana_local)}%` }} />
            <span className="bg-cloud/60" style={{ width: `${pct(res.empate)}%` }} />
            <span className="bg-[#E30613]" style={{ width: `${pct(res.gana_visitante)}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-muted">
            <span><b className="text-mango">{pct(res.gana_local)}%</b> {e.local}</span>
            <span><b className="text-ink">{pct(res.empate)}%</b> empate</span>
            <span><b className="text-[#ff6b75]">{pct(res.gana_visitante)}%</b> {e.visitante}</span>
          </div>
        </Card>
      )}

      {filas.length === 0 ? (
        <Card className="text-center text-sm text-muted">Todavía nadie jugó. ¡Sé el primero!</Card>
      ) : (
        <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {filas.map((f) => (
            <li key={f.pos} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <span className="w-6 text-xs font-bold text-muted tabular-nums">{repartido ? `#${f.pos}` : "·"}</span>
              <span className="min-w-0 flex-1 truncate">
                {f.display_name}
                <span className="ml-1 text-[11px] text-muted">{f.kind === "viajero" ? "🚗" : "🏠"}</span>
              </span>
              <span className="font-mono font-bold tabular-nums">{f.goles_local} - {f.goles_visitante}</span>
              {f.puntos !== null && (
                <span className={`w-14 text-right text-xs font-bold ${f.puntos > 0 ? "text-mango" : "text-muted"}`}>
                  {f.puntos > 0 ? `+${f.puntos}` : "0"} pts
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Reglas() {
  return (
    <Card className="mt-4 text-xs text-muted">
      <p className="font-bold text-ink">Cómo se juega</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-4">
        <li>Resultado exacto: <b className="text-mango">{PUNTOS_EXACTO} pts</b>. Acertar ganador (o empate): <b className="text-mango">{PUNTOS_GANADOR} pts</b>.</li>
        <li>Podés cambiar tu prode hasta que empieza el partido. Ahí se cierra solo.</li>
        <li>Vale el resultado del partido (90&apos; + alargue). Los penales no cuentan.</li>
        <li>Es gratis y sin apuestas: sólo se juegan Alti Puntos.</li>
      </ul>
    </Card>
  );
}
