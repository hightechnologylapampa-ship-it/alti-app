import type { Metadata } from "next";
import { Suspense } from "react";
import { Crown, Gift } from "lucide-react";
import { getTriviaRanking } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { isDemo } from "@/lib/supabase/env";
import { QUESTIONS, type TriviaRankRow } from "@/lib/trivia";
import { Card, DemoNotice, PageHeader, Skeleton } from "@/components/ui";
import { AutoRefresh } from "../comunidad/auto-refresh";
import { TriviaGame } from "./trivia-game";

export const metadata: Metadata = {
  title: "Trivia Rutera",
  description: "Partidas de 60 segundos sobre La Pampa, rutas y tecnología. Ranking semanal con premio en Alti.",
};

export default function TriviaPage() {
  return (
    <>
      <PageHeader eyebrow="Juego express · Mientras cargás" title="Trivia Rutera">
        {QUESTIONS.length} preguntas sobre La Pampa, rutas argentinas y tecnología. Ideal para los acompañantes.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}
      <Suspense fallback={<Skeleton className="h-80" />}>
        <Game />
      </Suspense>
      <Suspense fallback={<Skeleton className="mt-6 h-72" />}>
        <Podio />
      </Suspense>
      <Prize />
    </>
  );
}

async function Game() {
  const profile = await getCurrentProfile();
  return <TriviaGame loggedIn={!!profile} demo={isDemo} />;
}

/** Podio en vivo (se refresca solo) + tu puesto si estás fuera del top 5. */
async function Podio() {
  const [top, me] = await Promise.all([getTriviaRanking(0, 5), getMyRow()]);
  const meInTop = me && me.pos <= 5;
  return (
    <section aria-labelledby="podio-title" className="mt-6">
      <AutoRefresh seconds={20} />
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="podio-title" className="flex items-center gap-2 text-base font-bold">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mango opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-mango" />
          </span>
          Ranking de la semana
        </h2>
        <span className="text-xs text-muted">Se reinicia el lunes 00:00</span>
      </div>

      {top.length === 0 ? (
        <Card className="text-center text-sm text-muted">Todavía nadie jugó esta semana. ¡El podio es tuyo!</Card>
      ) : (
        <>
          <Podium rows={top.slice(0, 3)} myPos={me?.pos} />
          {top.length > 3 && (
            <ol className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {top.slice(3).map((r) => <Row key={r.pos} r={r} me={r.pos === me?.pos} />)}
            </ol>
          )}
        </>
      )}
      {me && !meInTop && (
        <ol className="mt-2 overflow-hidden rounded-2xl border border-mango/50 bg-surface">
          <Row r={me} me />
        </ol>
      )}
    </section>
  );
}

async function getMyRow(): Promise<TriviaRankRow | null> {
  if (isDemo) return null;
  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.rpc("trivia_ranking", { p_week_offset: 0, p_limit: 1 });
  return ((data as TriviaRankRow[]) ?? []).find((r) => r.is_me) ?? null;
}

const MEDAL = ["🥇", "🥈", "🥉"];

function Podium({ rows, myPos }: { rows: TriviaRankRow[]; myPos?: number }) {
  // Orden visual clásico: 2º - 1º - 3º
  const order = [rows[1], rows[0], rows[2]];
  const heights = ["h-20", "h-28", "h-16"];
  return (
    <div className="grid grid-cols-3 items-end gap-2 rounded-3xl border border-line bg-zeus px-3 pt-4">
      {order.map((r, i) =>
        r ? (
          <div key={r.pos} className="flex min-w-0 flex-col items-center text-center">
            {r.pos === 1 && <Crown className="mb-0.5 size-5 text-mango" />}
            <span
              className={`grid place-items-center rounded-full font-bold ${
                r.pos === 1 ? "size-14 bg-mango text-xl text-black" : "size-11 bg-surface-2 text-base text-ink"
              } ${r.pos === myPos ? "ring-2 ring-ok" : ""}`}
            >
              {r.display_name?.[0]?.toUpperCase() ?? "?"}
            </span>
            <p className="mt-1 w-full truncate text-xs font-bold">{r.display_name}</p>
            <p className="text-sm font-bold text-mango tabular-nums">{r.best_score}</p>
            <div className={`mt-1.5 flex w-full items-start justify-center rounded-t-xl pt-1.5 text-xl ${heights[i]} ${r.pos === 1 ? "bg-mango/25" : "bg-black/40"}`}>
              {MEDAL[r.pos - 1]}
            </div>
          </div>
        ) : (
          <div key={`empty-${i}`} />
        ),
      )}
    </div>
  );
}

function Row({ r, me }: { r: TriviaRankRow; me?: boolean }) {
  return (
    <li className={`flex items-center gap-3 px-4 py-2.5 text-sm ${me ? "bg-mango/10" : ""}`}>
      <span className="w-6 font-bold text-muted tabular-nums">#{r.pos}</span>
      <span className="min-w-0 flex-1 truncate font-medium">
        {r.display_name}
        {me && <span className="ml-1 text-xs text-mango">(vos)</span>}
      </span>
      <span className="text-[11px] text-muted">{r.games} {r.games === 1 ? "partida" : "partidas"}</span>
      <span className="w-14 text-right font-bold text-mango tabular-nums">{r.best_score}</span>
    </li>
  );
}

function Prize() {
  return (
    <Card className="mt-4 flex gap-3 text-sm">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mango/15 text-mango">
        <Gift className="size-5" />
      </span>
      <div>
        <p className="font-bold">Premio para el #1 de la semana</p>
        <p className="mt-0.5 text-muted">
          Quien quede primero el domingo a la noche se lleva un café, un sticker coleccionable de Alti o un acceso VIP a
          sorteos. Retiralo en el local mostrando tu perfil. Cuenta tu mejor partida de la semana.
        </p>
      </div>
    </Card>
  );
}
