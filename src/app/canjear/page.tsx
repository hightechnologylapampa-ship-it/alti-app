import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentProfile } from "@/lib/auth";
import { Card, PageHeader, Skeleton } from "@/components/ui";
import { ClaimForm } from "./claim-form";

export const metadata: Metadata = { title: "Sumar puntos" };

/**
 * Destino del QR que imprime/muestra el mostrador tras cada venta:
 *   https://<dominio>/canjear?code=AB12CD34
 * El cliente lo escanea con la cámara del celu y suma puntos en un toque.
 */
export default function CanjearPage({ searchParams }: PageProps<"/canjear">) {
  return (
    <>
      <PageHeader eyebrow="Sumar puntos" title="Registrá tu compra">
        Escaneá el QR de tu ticket o ingresá el código que te dieron en caja.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-40" />}>
        <Claim searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Claim({ searchParams }: { searchParams: PageProps<"/canjear">["searchParams"] }) {
  const sp = await searchParams;
  const code = typeof sp.code === "string" ? sp.code.toUpperCase().slice(0, 12) : "";
  const profile = await getCurrentProfile();
  if (!profile) {
    const next = `/canjear${code ? `?code=${code}` : ""}`;
    return (
      <Card className="space-y-3">
        {code && (
          <p className="text-sm">
            Tu código <span className="font-mono font-bold text-brand">{code}</span> está listo.
          </p>
        )}
        <p className="text-sm text-muted">Ingresá con tu email (sin contraseña) para guardarlo. Además ganás <b className="text-points">+50 pts</b> de bienvenida.</p>
        <Link href={`/ingresar?next=${encodeURIComponent(next)}`} className="flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-brand to-brand-2 font-semibold text-bg">
          Ingresar y sumar
        </Link>
      </Card>
    );
  }
  return <ClaimForm initialCode={code} />;
}
