import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPosts } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { levelFor } from "@/lib/gamification";
import { isDemo } from "@/lib/supabase/env";
import { Card, DemoNotice, PageHeader, Pill, Skeleton, shortDate } from "@/components/ui";
import { PostComposer } from "./post-composer";
import { LikeButton } from "./like-button";
import { PulsoDeLaRuta } from "./pulso";
import { TriviaBanner } from "@/components/trivia-banner";
import { PlaylistBanner } from "@/components/playlist-banner";
import { RinconContador } from "@/components/rincon-contador";

export const metadata: Metadata = { title: "Bitácora de ruta" };

const KIND = {
  ruta: { label: "Estado de ruta", tone: "points" },
  tip: { label: "Tip", tone: "brand" },
  pregunta: { label: "Pregunta", tone: "ok" },
} as const;

export default function ComunidadPage() {
  return (
    <>
      <PageHeader eyebrow="Comunidad" title="Bitácora de ruta">
        Locales y viajeros comparten el estado de la ruta, tips y preguntas.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}
      <Suspense fallback={<Skeleton className="mb-6 h-96" />}>
        <PulsoDeLaRuta />
      </Suspense>
      <TriviaBanner className="mb-3" />
      <PlaylistBanner className="mb-3" />
      <Suspense fallback={<Skeleton className="mb-6 h-[84px]" />}>
        <RinconContador className="mb-6" />
      </Suspense>
      <h2 className="mb-3 text-base font-bold">Conversación de la ruta</h2>
      <Suspense fallback={<Skeleton className="h-24" />}>
        <Composer />
      </Suspense>
      <Suspense fallback={<Skeleton className="mt-4 h-72" />}>
        <Feed />
      </Suspense>
    </>
  );
}

async function Composer() {
  const profile = await getCurrentProfile();
  if (!profile) {
    return (
      <Card className="text-sm">
        <p className="font-bold">Sumate a la conversación</p>
        <p className="mt-1 text-muted">Ingresá con tu email para publicar y ganar puntos.</p>
        <Link href="/ingresar?next=/comunidad" className="mt-3 inline-block font-bold text-brand">Ingresar →</Link>
      </Card>
    );
  }
  return <PostComposer />;
}

async function Feed() {
  const posts = await getPosts(40);
  return (
    <ul className="mt-4 space-y-3">
      {posts.map((p) => {
        const k = KIND[p.kind];
        const lvl = levelFor(p.author?.lifetime_points ?? 0).current.name;
        return (
          <li key={p.id} className="rounded-2xl border border-line bg-surface/90 p-4">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-brand/25 text-brand text-sm font-bold">
                {p.author?.display_name?.[0]?.toUpperCase() ?? "?"}
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-sm font-bold">{p.author?.display_name ?? "Anónimo"}</p>
                <p className="text-[11px] text-muted">
                  {p.author?.kind === "local" ? "Local" : "Viajero"} · {lvl} · {shortDate(p.created_at)}
                </p>
              </div>
              <Pill tone={k.tone}>{k.label}</Pill>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed">{p.body}</p>
            <div className="mt-3">
              <LikeButton postId={p.id} likes={p.likes} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
