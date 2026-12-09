import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Skeleton } from "@/components/ui";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar" };

export default function IngresarPage({ searchParams }: PageProps<"/ingresar">) {
  return (
    <>
      <PageHeader eyebrow="Tu cuenta" title="Entrá sin contraseña">
        Te mandamos un enlace a tu email. Un toque y listo: ideal para cuando estás en ruta.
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
  return <LoginForm next={next} />;
}
