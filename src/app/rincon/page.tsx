import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Archive, HandHelping } from "lucide-react";
import { getAuxilio, getPostales } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { isDemo } from "@/lib/supabase/env";
import { pushConfigured, VAPID_PUBLIC_KEY } from "@/lib/push";
import { PUNTOS_AUXILIO, PUNTOS_POSTAL } from "@/lib/rincon";
import { DemoNotice, Skeleton } from "@/components/ui";
import { Polaroids } from "./polaroids";
import { PostalForm } from "./postal-form";
import { PreguntaForm } from "./pregunta-form";
import { AuxilioList } from "./auxilio-list";
import { PushToggle } from "./push-toggle";
import { manuscrita } from "./fonts";

export const metadata: Metadata = {
  title: "El Rincón del Mate",
  description: "Libro de visitas de los viajeros que paran en Alti y red de auxilio entre ruteros con los vecinos de General Acha.",
};

export default function RinconPage() {
  return (
    <div className={manuscrita.variable}>
      <header className="relative -mx-4 -mt-4 mb-5 overflow-hidden border-b border-[#5a3d22]/60 bg-gradient-to-b from-[#3a2616] via-[#2b2018] to-transparent px-4 pt-[max(env(safe-area-inset-top),1.25rem)] pb-5">
        <span className="pointer-events-none absolute -top-16 -right-10 size-44 rounded-full bg-mango/25 blur-3xl" />
        <span className="pointer-events-none absolute top-6 -left-12 size-32 rounded-full bg-[#7a9a3a]/20 blur-3xl" />
        <p className="relative text-xs font-bold tracking-widest text-mango uppercase">El Rincón del Mate</p>
        <h1 className="relative mt-1 text-2xl leading-tight font-bold tracking-tight">
          Acá se para, se ceba uno
          <br />y se da una mano 🧉
        </h1>
        <p className="relative mt-2 text-sm text-cloud">
          Dejá tu postal en el libro de visitas de la estación, o pedile un dato a los vecinos de General Acha.
        </p>
        <nav className="relative mt-4 grid grid-cols-2 gap-2 text-sm font-bold">
          <a href="#libro" className="rounded-xl bg-mango px-3 py-2.5 text-center text-black">📸 Libro de visitas</a>
          <a href="#auxilio" className="rounded-xl border border-mango/50 bg-black/30 px-3 py-2.5 text-center">🤝 Pedir una mano</a>
        </nav>
      </header>

      {isDemo && <div className="mb-4"><DemoNotice /></div>}

      {/* ---------- Libro de visitas ---------- */}
      <section id="libro" className="scroll-mt-4">
        <h2 className="text-xl font-bold tracking-tight">Libro de visitas</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Una foto del viaje o del auto en la estación y un saludo para los que vienen. Las postales quedan acá para siempre.
        </p>
        <Suspense fallback={<Skeleton className="mb-5 h-40" />}>
          <Composer />
        </Suspense>
        <p className="mb-4 text-center text-[11px] text-muted">+{PUNTOS_POSTAL} Alti Puntos por tu postal (1 por día)</p>
        <Suspense fallback={<div className="grid grid-cols-2 gap-3"><Skeleton className="h-60" /><Skeleton className="h-60" /></div>}>
          <Libro />
        </Suspense>
      </section>

      {/* ---------- Red de auxilio ---------- */}
      <section id="auxilio" className="mt-10 scroll-mt-4">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-mango uppercase">
          <HandHelping className="size-4" /> Red de auxilio entre ruteros
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight">¿Necesitás una mano?</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Un cable raro, un gomero abierto el domingo, una farmacia de turno: preguntá y te responden los vecinos de General Acha.
        </p>
        <Suspense fallback={<Skeleton className="mb-5 h-44" />}>
          <AuxilioComposer />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-72" />}>
          <Auxilio />
        </Suspense>
      </section>
    </div>
  );
}

async function Composer() {
  const profile = await getCurrentProfile();
  return <PostalForm loggedIn={!!profile} />;
}

async function Libro() {
  const postales = await getPostales(40);
  if (!postales.length) {
    return (
      <p className="rounded-2xl border border-dashed border-mango/50 p-5 text-center text-sm text-muted">
        El libro está esperando su primera postal. ¿La dejás vos?
      </p>
    );
  }
  return <Polaroids postales={postales} />;
}

async function AuxilioComposer() {
  const profile = await getCurrentProfile();
  const local = !!profile?.is_local;
  return (
    <>
      <PreguntaForm loggedIn={!!profile} />
      {profile && (
        <div className="mt-3">
          {local ? (
            <PushToggle enabled={pushConfigured()} publicKey={VAPID_PUBLIC_KEY} />
          ) : (
            <p className="rounded-xl border border-line bg-surface/60 px-3 py-2.5 text-xs text-muted">
              🏠 ¿Sos de General Acha? Elegí <span className="font-bold text-ink">“Soy de la zona”</span> en{" "}
              <Link href="/puntos" className="font-bold text-mango underline underline-offset-2">tu perfil</Link> para recibir avisos y sumar +{PUNTOS_AUXILIO} pts por cada viajero que ayudes.
            </p>
          )}
        </div>
      )}
    </>
  );
}

async function Auxilio() {
  const [activas, archivo, profile] = await Promise.all([getAuxilio(false), getAuxilio(true), getCurrentProfile()]);
  return (
    <>
      {activas.length ? (
        <AuxilioList preguntas={activas} userId={profile?.id ?? null} isLocal={!!profile?.is_local} />
      ) : (
        <p className="rounded-2xl border border-line bg-surface p-4 text-center text-sm text-muted">
          Ahora no hay consultas abiertas. ¡Toda la ruta en orden! 🛣️
        </p>
      )}
      {archivo.length > 0 && (
        <details className="group mt-5 rounded-2xl border border-line bg-surface/60">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-bold">
            <Archive className="size-4 text-mango" /> Archivo de consultas resueltas
            <span className="ml-auto text-xs font-medium text-muted group-open:hidden">Ver {archivo.length}</span>
          </summary>
          <div className="border-t border-line p-3">
            <AuxilioList preguntas={archivo} userId={profile?.id ?? null} isLocal={!!profile?.is_local} archivo />
          </div>
        </details>
      )}
      <p className="mt-4 text-center text-[11px] text-muted">
        Los vecinos de Acha suman +{PUNTOS_AUXILIO} Alti Puntos por cada consulta que responden.
      </p>
    </>
  );
}
