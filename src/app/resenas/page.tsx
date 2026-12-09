import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getReviews } from "@/lib/data";
import { getCurrentProfile, getReviewablePurchases } from "@/lib/auth";
import { getGoogleReviews } from "@/lib/google-reviews";
import { GoogleReviews } from "@/components/google-reviews";
import { Card, PageHeader, SectionTitle, Skeleton, Stars, VerifiedBadge, longDate } from "@/components/ui";
import { ReviewForm } from "./review-form";

export const metadata: Metadata = { title: "Reseñas" };

export default function ResenasPage() {
  return (
    <>
      <PageHeader eyebrow="Reseñas" title="Lo que dicen nuestros clientes">
        Opiniones reales publicadas en Google Maps.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-52" />}>
        <GoogleBlock />
      </Suspense>
      <Suspense fallback={null}>
        <AppReviews />
      </Suspense>
      <Suspense fallback={null}>
        <WriteReview />
      </Suspense>
    </>
  );
}

async function GoogleBlock() {
  const data = await getGoogleReviews();
  return <GoogleReviews data={data} />;
}

/** Calificaciones internas atadas a compras verificadas (sólo se muestra si hay). */
async function AppReviews() {
  const reviews = await getReviews(20);
  if (!reviews.length) return null;
  return (
    <>
      <SectionTitle title="Calificaciones verificadas en la app" />
      <ul className="space-y-3">
        {reviews.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">{r.author?.display_name ?? "Cliente"}</p>
              <span className="text-[11px] text-muted">{longDate(r.created_at)}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              <span className="flex items-center gap-1">Atención <Stars value={r.rating_service} size={12} /></span>
              <span className="flex items-center gap-1">Producto <Stars value={r.rating_product} size={12} /></span>
            </div>
            {r.comment && <p className="mt-2 text-sm">{r.comment}</p>}
            <div className="mt-3"><VerifiedBadge /></div>
          </li>
        ))}
      </ul>
    </>
  );
}

async function WriteReview() {
  const profile = await getCurrentProfile();
  if (!profile) {
    return (
      <Card className="mt-6 text-sm">
        <p className="font-bold">¿Compraste en Alti?</p>
        <p className="mt-1 text-muted">Registrá tu ticket, sumá puntos y calificá tu compra en la app: +30 puntos.</p>
        <Link href="/canjear" className="mt-3 inline-block font-bold text-brand">Sumar mi compra →</Link>
      </Card>
    );
  }
  const purchases = await getReviewablePurchases(profile.id);
  if (!purchases.length) return null;
  return <ReviewForm purchases={purchases} />;
}
