import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentProfile } from "@/lib/auth";
import { Card, PageHeader, Skeleton } from "@/components/ui";
import { DeliverForm, NewsForm, PurchaseCodeForm } from "./staff-forms";

export const metadata: Metadata = { title: "Mostrador", robots: { index: false } };

/** Panel para el personal: generar QR de compra, entregar canjes, publicar novedades. */
export default function MostradorPage() {
  return (
    <>
      <PageHeader eyebrow="Sólo personal" title="Panel del mostrador" />
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Gate />
      </Suspense>
    </>
  );
}

async function Gate() {
  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "staff" && profile.role !== "admin")) {
    return (
      <Card className="text-sm text-muted">
        Esta sección es para el personal de Alti.{" "}
        <Link href="/ingresar?next=/mostrador" className="font-semibold text-brand">Ingresar</Link>
      </Card>
    );
  }
  return (
    <div className="space-y-4">
      <PurchaseCodeForm />
      <DeliverForm />
      <NewsForm />
    </div>
  );
}
