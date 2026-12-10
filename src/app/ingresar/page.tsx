import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Skeleton } from "@/components/ui";
import { isGoogleLoginEnabled } from "@/lib/auth-providers";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar" };

export default function IngresarPage({ searchParams }: PageProps<"/ingresar">) {
  return (
    <>
      <PageHeader eyebrow="Tu cuenta" title="Entrá sin contraseña">
        Sin claves ni formularios largos. Funciona igual desde la app instalada.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-32" />}>
        <WithNext searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function WithNext({ searchParams }: { searchParams: PageProps<"/ingresar">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/") ? sp.next : "/puntos";
  const error = typeof sp.error === "string" ? sp.error : undefined;
  const google = await isGoogleLoginEnabled();
  return <LoginForm next={next} error={error} google={google} />;
}
