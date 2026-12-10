import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Trophy } from "lucide-react";
import { getRanking } from "@/lib/data";
import { getCurrentProfile, getMyRanking } from "@/lib/auth";
import { isDemo } from "@/lib/supabase/env";
import { RANKING_TOP } from "@/lib/ranking";
import { Card, DemoNotice, PageHeader, SectionTitle, Skeleton } from "@/components/ui";
import { RankingList } from "@/components/ranking-list";
import { AutoRefresh } from "../comunidad/auto-refresh";
import { RankingTabs } from "./ranking-tabs";

export const metadata: Metadata = {
  title: "Ranking de Alti Puntos",
  description: "Los 10 viajeros y vecinos con más Alti Puntos, de la semana y de siempre.",
};

export default function RankingPage() {
  return (
    <>
      <PageHeader eyebrow="Alti Puntos" title="Ranking de la ruta">
        Los que más suman comprando, reseñando, jugando y ayudando a otros viajeros.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}
      <Suspense fallback={<Skeleton className="h-[520px]" />}>
        <Board />
      </Suspense>
      <Suspense fallback={null}>
        <JoinCta />
      </Suspense>
      <SectionTitle title="¿Cómo subo en el ranking?" href="/puntos" cta="Ver cómo sumar" />
      <Card className="text-sm text-muted">
        Cuentan todos los Alti Puntos que ganás: compras verificadas, reseñas, Bitácora, Pulso de la Ruta, Pasaporte,
        Trivia y más. Canjear premios <span className="font-bold text-ink">no</span> te baja de puesto. “Esta semana” se
        reinicia el lunes a las 00:00.
      </Card>
    </>
  );
}

async function Board() {
  const [semana, total, meSemana, meTotal] = await Promise.all([
    getRanking("semana", RANKING_TOP),
    getRanking("total", RANKING_TOP),
    getMyRanking("semana"),
    getMyRanking("total"),
  ]);
  return (
    <>
      <AutoRefresh seconds={30} />
      <RankingTabs
        semana={<RankingList rows={semana} me={meSemana} empty="Todavía nadie sumó puntos esta semana. ¡El primer puesto es tuyo!" />}
        total={<RankingList rows={total} me={meTotal} empty="Todavía no hay puntos en el ranking." />}
      />
    </>
  );
}

/** Sin sesión: invitación a entrar al ranking. */
async function JoinCta() {
  if (isDemo) return null;
  const profile = await getCurrentProfile();
  if (profile) return null;
  return (
    <Card className="mt-4 flex items-center gap-3 text-sm">
      <Trophy className="size-8 shrink-0 text-points" />
      <p className="flex-1">
        <span className="font-bold">¿Querés aparecer acá?</span>
        <br />
        <span className="text-muted">Creá tu cuenta y arrancás con 50 puntos.</span>
      </p>
      <Link href="/ingresar?next=/ranking" className="rounded-xl bg-brand px-3 py-2 font-bold text-bg">Ingresar</Link>
    </Card>
  );
}
