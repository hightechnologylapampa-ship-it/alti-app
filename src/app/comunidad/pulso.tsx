import Link from "next/link";
import { Radio } from "lucide-react";
import { getRouteAlerts } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { pulsoRankFor } from "@/lib/pulso";
import { PulsoReporter } from "./pulso-reporter";
import { PulsoAlertCard } from "./pulso-alert";
import { AutoRefresh } from "./auto-refresh";

/** "El Pulso de la Ruta": tablero vivo de alertas de un toque. Lee cookies => va dentro de <Suspense>. */
export async function PulsoDeLaRuta() {
  const [profile, alerts] = await Promise.all([getCurrentProfile(), getRouteAlerts()]);
  const live = alerts; // ya vienen filtradas por vencimiento desde la base
  const rank = profile ? pulsoRankFor(profile.pulso_validados ?? 0) : null;

  return (
    <section aria-labelledby="pulso-title" className="mb-6 overflow-hidden rounded-3xl border border-mango/40 bg-zeus">
      <AutoRefresh seconds={60} />
      <div className="relative p-4 pb-3">
        <div className="pointer-events-none absolute -top-20 -right-16 size-48 rounded-full bg-mango/20 blur-3xl" />
        <div className="flex items-center gap-2">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mango opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-mango" />
          </span>
          <p className="text-[11px] font-bold tracking-widest text-mango uppercase">En vivo · RN 152 y RN 35</p>
        </div>
        <h2 id="pulso-title" className="mt-1 flex items-center gap-2 text-xl font-bold tracking-tight">
          <Radio className="size-5 text-mango" /> El Pulso de la Ruta
        </h2>
        <p className="mt-1 text-sm text-muted">¿Acabás de pasar? Avisá con un toque a los que vienen detrás.</p>

        {rank && (
          <div className="mt-3 rounded-2xl bg-black/40 p-3">
            <div className="flex items-center justify-between text-xs">
              <span>
                Tu rango: <span className="font-bold text-mango">{rank.current.name}</span>
              </span>
              {rank.next ? (
                <span className="text-muted">
                  {rank.next.min - (profile?.pulso_validados ?? 0)} validadas para {rank.next.name}
                </span>
              ) : (
                <span className="text-muted">Rango máximo 🏆</span>
              )}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-mango" style={{ width: `${Math.round(rank.progress * 100)}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-black/60 bg-black/25 p-4">
        <PulsoReporter loggedIn={!!profile} />
      </div>

      <div className="border-t border-black/60 p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="text-sm font-bold">
            Alertas activas{" "}
            <Link href="/ruta" className="ml-1 text-xs font-bold text-mango">Ver estado completo →</Link>
          </h3>
          <span className="text-[11px] text-muted">{live.length === 0 ? "Sin novedades" : `${live.length} vigentes`}</span>
        </div>
        {live.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-4 text-center text-sm text-muted">
            Ruta tranquila por ahora. Si ves algo, avisá arriba 👆
          </p>
        ) : (
          <ul className="space-y-2.5">
            {live.map((a) => (
              <PulsoAlertCard key={a.id} alert={a} loggedIn={!!profile} meId={profile?.id ?? null} />
            ))}
          </ul>
        )}
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Las alertas vencen solas en 2 a 4 h. Cada “Sigue así” la renueva y le suma +10 pts a quien avisó.{" "}
          {!profile && (
            <Link href="/ingresar?next=/comunidad" className="font-bold text-brand">Ingresá para participar →</Link>
          )}
        </p>
      </div>
    </section>
  );
}
