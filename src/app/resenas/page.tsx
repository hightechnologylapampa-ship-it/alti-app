import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getReviews, getReviewStats } from "@/lib/data";
import { getCurrentProfile, getReviewablePurchases } from "@/lib/auth";
import { isDemo } from "@/lib/supabase/env";
import { Card, DemoNotice, PageHeader, Pill, Skeleton, Stars, VerifiedBadge, shortDate } from "@/components/ui";
import { ReviewForm } from "./review-form";

export const metadata: Metadata = { title: "Reseñas verificadas" };

export default function ResenasPage() {
  return (
    <>
      <PageHeader eyebrow="Reseñas verificadas" title="Opiniones de compras reales">
        Sólo puede opinar quien compró: cada reseña está atada a un ticket del local.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}
      <Suspense fallback={<Skeleton className="h-28" />}>
        <Stats />
      </Suspense>
      <Suspense fallback={null}>
        <WriteReview />
      </Suspense>
      <Suspense fallback={<Skeleton className="mt-4 h-64" />}>
        <ReviewList />
      </Suspense>
    </>
  );
}

async function Stats() {
  const s = await getReviewStats();
  return (
    <Card className="grid grid-cols-2 text-center">
      <div className="border-r border-line">
        <p className="text-3xl font-black">{s.avg_service ?? "–"}</p>
        <Stars value={Number(s.avg_service ?? 0)} />
        <p className="mt-1 text-xs text-muted">Atención</p>
      </div>
      <div>
        <p className="text-3xl font-black">{s.avg_product ?? "–"}</p>
        <Stars value={Number(s.avg_product ?? 0)} />
        <p className="mt-1 text-xs text-muted">Productos</p>
      </div>
      <p className="col-span-2 mt-3 border-t border-line pt-3 text-xs text-muted">{s.total} reseñas verificadas</p>
    </Card>
  );
}

async function WriteReview() {
  const profile = await getCurrentProfile();
  if (!profile) {
    return (
      <Card className="mt-4 text-sm">
        <p className="font-semibold">¿Compraste en Alti?</p>
        <p className="mt-1 text-muted">Sumá tu ticket y dejá tu reseña verificada: ganás +30 puntos.</p>
        <Link href="/canjear" className="mt-3 inline-block font-semibold text-brand">Sumar mi compra →</Link>
      </Card>
    );
  }
  const purchases = await getReviewablePurchases(profile.id);
  if (!purchases.length) return null;
  return <ReviewForm purchases={purchases} />;
}

async function ReviewList() {
  const reviews = await getReviews(30);
  if (!reviews.length) return <p className="mt-6 text-sm text-muted">Todavía no hay reseñas.</p>;
  return (
    <ul className="mt-4 space-y-3">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-2xl border border-line bg-surface/90 p-4">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-surface-2 text-sm font-bold">
              {r.author?.display_name?.[0]?.toUpperCase() ?? "?"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{r.author?.display_name ?? "Cliente"}</p>
              <p className="text-[11px] text-muted">{shortDate(r.created_at)}</p>
            </div>
            <Pill tone={r.author?.kind === "local" ? "ok" : "brand"}>{r.author?.kind === "local" ? "Local" : "Viajero"}</Pill>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1">Atención <Stars value={r.rating_service} size={12} /></span>
            <span className="flex items-center gap-1">Producto <Stars value={r.rating_product} size={12} /></span>
          </div>
          {r.comment && <p className="mt-2 text-sm">{r.comment}</p>}
          <div className="mt-3">
            <VerifiedBadge />
          </div>
        </li>
      ))}
    </ul>
  );
}
