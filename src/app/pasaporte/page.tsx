import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight, Info } from "lucide-react";
import { getMuro, getRutasMes } from "@/lib/data";
import { getCurrentProfile, getMyPasaporte } from "@/lib/auth";
import { isDemo } from "@/lib/supabase/env";
import { CIUDAD, INSIGNIA, PUNTOS_CHECKIN, type MiInsignia, type MiSello } from "@/lib/pasaporte";
import { Card, DemoNotice, PageHeader, Pill, SectionTitle, Skeleton, shortDate } from "@/components/ui";
import { KmComunidad } from "@/components/km-comunidad";
import { InsigniasGrid } from "@/components/insignias";
import { AutoRefresh } from "../comunidad/auto-refresh";
import { CheckinForm } from "./checkin-form";
import { RutasMapLoader } from "./rutas-map-loader";
import { Hace } from "./hace";

export const metadata: Metadata = {
  title: "Pasaporte de Viajero",
  description: "¿De dónde venís y adónde vas? Sellá tu parada en Alti Acha, sumá km a la comunidad y coleccioná insignias.",
};

export default function PasaportePage() {
  return (
    <>
      <PageHeader eyebrow="Pasaporte de Viajero" title="¿De dónde venís y adónde vas?">
        Dejá tu sello en Alti Acha: sumás tus km al contador de la comunidad y coleccionás insignias.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}

      <Suspense fallback={<Skeleton className="h-28" />}>
        <KmComunidad link={false} />
      </Suspense>

      <Suspense fallback={<Skeleton className="mt-4 h-72" />}>
        <MiPasaporte />
      </Suspense>

      <SectionTitle title="Rutas de este mes" />
      <Suspense fallback={<Skeleton className="h-72" />}>
        <Rutas />
      </Suspense>

      <Suspense fallback={<Skeleton className="mt-7 h-72" />}>
        <Muro />
      </Suspense>
    </>
  );
}

/** Check-in + (si hay sesión) mis insignias y mis sellos. */
async function MiPasaporte() {
  const profile = await getCurrentProfile();
  const mio = profile ? await getMyPasaporte(profile.id) : null;
  return (
    <>
      <Card className="mt-4 border-mango/40">
        <CheckinForm loggedIn={!!profile} />
      </Card>
      <p className="mt-2 text-center text-[11px] text-muted">
        +{PUNTOS_CHECKIN} Alti Puntos por el primer sello del día · un sello por parada
      </p>

      <SectionTitle title={mio ? "Mis insignias" : "Insignias coleccionables"} />
      <InsigniasGrid mias={mio?.insignias ?? null} />

      {mio && mio.sellos.length > 0 && <MisSellos sellos={mio.sellos} insignias={mio.insignias} />}
    </>
  );
}

function MisSellos({ sellos, insignias }: { sellos: MiSello[]; insignias: MiInsignia[] }) {
  const total = sellos.reduce((s, x) => s + x.km, 0);
  return (
    <>
      <SectionTitle title="Mis sellos" />
      <p className="-mt-1 mb-3 text-xs text-muted">
        {sellos.length} {sellos.length === 1 ? "parada" : "paradas"} · {total.toLocaleString("es-AR")} km recorridos · {insignias.length}/4 insignias
      </p>
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {sellos.map((s, i) => (
          <li
            key={s.id}
            className={`grid w-32 shrink-0 snap-start place-items-center rounded-2xl border border-line bg-surface p-3 text-center ${i % 2 ? "rotate-1" : "-rotate-1"}`}
          >
            <span className="grid size-20 place-items-center rounded-full border-4 border-double border-mango/80 text-mango">
              <span>
                <span className="block text-[9px] font-bold tracking-widest uppercase">Alti · Acha</span>
                <span className="block text-xs font-bold text-ink">{shortDate(s.created_at)}</span>
                <span className="block text-[10px] font-bold">{s.km.toLocaleString("es-AR")} km</span>
              </span>
            </span>
            <span className="mt-2 line-clamp-2 text-[11px] leading-tight font-medium">
              {CIUDAD[s.origen]?.nombre ?? s.origen} → {CIUDAD[s.destino]?.nombre ?? s.destino}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

async function Rutas() {
  const rutas = await getRutasMes();
  return (
    <>
      <div className="h-72 overflow-hidden rounded-2xl border border-line">
        <RutasMapLoader rutas={rutas} />
      </div>
      <p className="mt-2 text-xs text-muted">
        {rutas.length ? "Cada línea es una ruta de este mes y pasa por Alti. Más gruesa = más viajeros." : "Todavía no hay sellos este mes. ¡Dejá el primero!"}
      </p>
    </>
  );
}

/** Muro de Destinos: público, se refresca solo. */
async function Muro() {
  const muro = await getMuro(20);
  return (
    <section aria-labelledby="muro-title">
      <AutoRefresh seconds={30} />
      <div className="mt-7 mb-3 flex items-baseline justify-between">
        <h2 id="muro-title" className="flex items-center gap-2 text-base font-bold">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mango opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-mango" />
          </span>
          Muro de Destinos
        </h2>
        <span className="text-xs text-muted">Últimos viajeros</span>
      </div>
      {muro.length === 0 ? (
        <Card className="text-center text-sm text-muted">Nadie selló todavía. ¡Sé el primero en dejar tu ruta!</Card>
      ) : (
        <ol className="space-y-2">
          {muro.map((m) => (
            <li key={m.id} className="rounded-2xl border border-line bg-surface p-3">
              <div className="flex items-center gap-2 text-sm font-bold">
                <span className="min-w-0 truncate">{m.origen_nombre}</span>
                <ArrowRight className="size-4 shrink-0 text-mango" />
                <span className="min-w-0 truncate">{m.destino_nombre}</span>
                <span className="ml-auto shrink-0 text-xs font-bold text-mango tabular-nums">{m.km.toLocaleString("es-AR")} km</span>
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                <span className="truncate">
                  {m.display_name} · Parada en Alti Acha · <Hace iso={m.created_at} />
                </span>
                {m.kind === "local" && <Pill>Local</Pill>}
                {m.insignias.length > 0 && (
                  <span className="ml-auto shrink-0" title={m.insignias.map((i) => INSIGNIA[i]?.nombre).join(", ")}>
                    {m.insignias.map((i) => INSIGNIA[i]?.emoji).join(" ")}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-3 flex items-center justify-center gap-1 text-[11px] text-muted">
        <Info className="size-3" /> Los km son aproximados: origen → Gral. Acha → destino.
      </p>
    </section>
  );
}
