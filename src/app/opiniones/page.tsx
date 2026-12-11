import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Smartphone } from "lucide-react";
import { getAppReviews, getAppReviewStats } from "@/lib/data";
import { getCurrentProfile, getMyAppReview } from "@/lib/auth";
import { isDemo } from "@/lib/supabase/env";
import { Card, DemoNotice, PageHeader, SectionTitle, Skeleton, Stars, longDate } from "@/components/ui";
import { AppReviewForm } from "./app-review-form";

export const metadata: Metadata = {
  title: "Calificá la app",
  description: "Opiniones de los usuarios sobre Alti App. Dejá tu calificación de 1 a 5 estrellas.",
};

export default function OpinionesPage() {
  return (
    <>
      <PageHeader eyebrow="Alti App" title="¿Qué te parece la app?">
        Opiniones de quienes usan la app. Son sobre la app, no sobre el local.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}
      <Suspense fallback={<Skeleton className="h-28" />}>
        <Resumen />
      </Suspense>
      <Suspense fallback={<Skeleton className="mt-4 h-56" />}>
        <MiResena />
      </Suspense>
      <Suspense fallback={<Skeleton className="mt-7 h-64" />}>
        <Lista />
      </Suspense>
    </>
  );
}

async function Resumen() {
  const { total, promedio } = await getAppReviewStats();
  return (
    <Card className="flex items-center gap-4 border-brand/30 bg-gradient-to-br from-brand/10 to-surface">
      <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand/15 text-brand">
        <Smartphone className="size-7" />
      </div>
      {total > 0 && promedio != null ? (
        <div>
          <p className="flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight">{promedio.toFixed(1).replace(".", ",")}</span>
            <span className="text-sm text-muted">de 5</span>
          </p>
          <Stars value={promedio} size={16} />
          <p className="mt-1 text-xs text-muted">
            {total} {total === 1 ? "reseña" : "reseñas"} de usuarios
          </p>
        </div>
      ) : (
        <div>
          <p className="font-bold">Todavía no hay reseñas</p>
          <p className="text-sm text-muted">¡Sé el primero en calificar la app!</p>
        </div>
      )}
    </Card>
  );
}

async function MiResena() {
  const profile = await getCurrentProfile();
  if (!profile) {
    return (
      <Card className="mt-4 text-sm">
        <p className="font-bold">¿Usaste la app?</p>
        <p className="mt-1 text-muted">Ingresá con tu cuenta para dejar tu calificación. Es una sola por persona y la podés editar cuando quieras.</p>
        <Link href="/ingresar?next=/opiniones" className="mt-3 inline-block font-bold text-brand">Ingresar →</Link>
      </Card>
    );
  }
  const mia = await getMyAppReview(profile.id);
  return <AppReviewForm nombre={profile.display_name} existente={mia} />;
}

async function Lista() {
  const reviews = await getAppReviews(50);
  if (!reviews.length) return null;
  return (
    <>
      <SectionTitle title="Lo más reciente" />
      <ul className="space-y-3">
        {reviews.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-sm font-bold">{r.author?.display_name ?? "Usuario"}</p>
              <span className="shrink-0 text-[11px] text-muted">{longDate(r.created_at)}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <Stars value={r.rating} size={13} />
              {r.updated_at.slice(0, 16) !== r.created_at.slice(0, 16) && <span className="text-[11px] text-muted">· editada</span>}
            </div>
            <p className="mt-2 text-sm whitespace-pre-line">{r.comment}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
