import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Radio, ShieldCheck, TriangleAlert } from "lucide-react";
import { getRouteAlerts } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { ALERT_KIND, TRAMO_GROUPS } from "@/lib/pulso";
import { isDemo } from "@/lib/supabase/env";
import { DemoNotice, PageHeader, Skeleton } from "@/components/ui";
import type { RouteAlert } from "@/lib/types";
import { PulsoReporter } from "../comunidad/pulso-reporter";
import { PulsoAlertCard } from "../comunidad/pulso-alert";
import { AutoRefresh } from "../comunidad/auto-refresh";

export const metadata: Metadata = {
  title: "Estado de la Ruta 152",
  description: "Reportes en vivo de viajeros: animales sueltos, baches, neblina, cortes y obras en la RN 152 y la RN 35.",
};

/** Tipos que conviene mirar primero (pueden frenarte o son peligrosos). */
const SERIOUS = new Set(["corte", "animales", "neblina"]);

export default function RutaPage() {
  return (
    <>
      <PageHeader eyebrow="En vivo · reportado por viajeros" title="Estado de la Ruta 152">
        ¿Qué hay más adelante? Mirá lo que avisaron los que acaban de pasar.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}
      <Suspense fallback={<Skeleton className="h-[600px]" />}>
        <EstadoRuta />
      </Suspense>
    </>
  );
}

async function EstadoRuta() {
  await connection(); // tablero en vivo: siempre se arma al pedirlo
  const [profile, alerts] = await Promise.all([getCurrentProfile(), getRouteAlerts()]);
  const serious = alerts.filter((a) => SERIOUS.has(a.kind)).length;
  const byTramo = new Map<string, RouteAlert[]>();
  for (const a of alerts) byTramo.set(a.tramo, [...(byTramo.get(a.tramo) ?? []), a]);
  const rn152 = TRAMO_GROUPS[0];

  return (
    <>
      <AutoRefresh seconds={60} />

      {/* Resumen de un vistazo */}
      <div
        role="status"
        className={`mb-4 flex items-center gap-3 rounded-2xl border p-4 ${
          alerts.length === 0 ? "border-ok/40 bg-ok/10" : serious ? "border-danger/50 bg-danger/10" : "border-mango/50 bg-mango/10"
        }`}
      >
        {alerts.length === 0 ? (
          <ShieldCheck className="size-8 shrink-0 text-ok" />
        ) : (
          <TriangleAlert className={`size-8 shrink-0 ${serious ? "text-danger" : "text-mango"}`} />
        )}
        <div>
          <p className="font-bold">
            {alerts.length === 0
              ? "Sin reportes activos"
              : `${alerts.length} ${alerts.length === 1 ? "reporte activo" : "reportes activos"}`}
          </p>
          <p className="text-sm text-muted">
            {alerts.length === 0
              ? "Nadie avisó nada en las últimas horas. Igual, manejá con cuidado."
              : serious
                ? `${serious} de atención: cortes, animales o neblina.`
                : "Nada grave por ahora: revisá el detalle abajo."}
          </p>
        </div>
      </div>

      {/* Mapa lineal de la RN 152 */}
      <section aria-labelledby="mapa-152" className="mb-6 rounded-3xl border border-line bg-surface p-4">
        <h2 id="mapa-152" className="text-base font-bold">RN 152, tramo por tramo</h2>
        <p className="mb-3 text-xs text-muted">De la RN 35 hacia Neuquén. Alti está en General Acha, junto a la Axion.</p>
        <ol className="relative ml-2 border-l-2 border-dashed border-line">
          <Parada nombre="Padre Buodo (empalme RN 35)" />
          {rn152.tramos.map((t, i) => {
            const here = byTramo.get(t.label) ?? [];
            const destino = t.detalle.split(" – ").pop() ?? "";
            return (
              <li key={t.label}>
                <div className="relative py-2 pl-5">
                  <span
                    className={`absolute top-1/2 -left-[5px] h-[calc(100%-8px)] w-2 -translate-y-1/2 rounded-full ${
                      here.some((a) => SERIOUS.has(a.kind)) ? "bg-danger" : here.length ? "bg-mango" : "bg-ok/60"
                    }`}
                    aria-hidden
                  />
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2">
                    <span className="text-xs text-muted">
                      {t.km ? `~${t.km} km` : ""}
                      {here.length === 0 && <span className="ml-2 text-ok">Sin reportes</span>}
                    </span>
                    <span className="flex flex-wrap justify-end gap-1">
                      {here.map((a) => (
                        <a
                          key={a.id}
                          href={`#alerta-${a.id}`}
                          title={ALERT_KIND[a.kind]?.label}
                          className="rounded-lg bg-black/50 px-1.5 py-0.5 text-lg leading-none"
                        >
                          {ALERT_KIND[a.kind]?.emoji ?? "⚠️"}
                        </a>
                      ))}
                    </span>
                  </div>
                </div>
                <Parada nombre={destino} alti={i === 0} />
              </li>
            );
          })}
        </ol>
      </section>

      {/* Reportar */}
      <section aria-labelledby="reportar" className="mb-6 rounded-3xl border border-mango/40 bg-zeus p-4">
        <h2 id="reportar" className="flex items-center gap-2 text-base font-bold">
          <Radio className="size-5 text-mango" /> ¿Acabás de pasar? Avisá
        </h2>
        <p className="mt-1 mb-3 text-sm text-muted">
          Un toque y listo. <span className="font-bold text-mango">+5 Alti Puntos</span> por reporte (hasta 3 por día).
        </p>
        <PulsoReporter loggedIn={!!profile} next="/ruta" />
      </section>

      {/* Lista completa */}
      <section aria-labelledby="activos">
        <h2 id="activos" className="mb-3 text-base font-bold">Reportes activos</h2>
        {alerts.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-4 text-center text-sm text-muted">
            Ruta tranquila por ahora. Si ves algo, avisá arriba 👆
          </p>
        ) : (
          <ul className="space-y-2.5">
            {[...alerts]
              .sort((a, b) => Number(SERIOUS.has(b.kind)) - Number(SERIOUS.has(a.kind)))
              .map((a) => (
                <PulsoAlertCard key={a.id} alert={a} loggedIn={!!profile} meId={profile?.id ?? null} next="/ruta" anchor />
              ))}
          </ul>
        )}
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Los reportes vencen solos (2 h; baches, obras y desvíos 4 h) o cuando quien lo publicó lo marca como resuelto.
          Cada confirmación de otro viajero lo renueva. Es información de la comunidad: ante la duda, consultá a Vialidad o a la policía caminera.{" "}
          {!profile && (
            <Link href="/ingresar?next=/ruta" className="font-bold text-brand">Ingresá para reportar →</Link>
          )}
        </p>
      </section>
    </>
  );
}

function Parada({ nombre, alti = false }: { nombre: string; alti?: boolean }) {
  return (
    <div className="relative py-1 pl-5">
      <span
        className={`absolute top-1/2 -left-[7px] size-3 -translate-y-1/2 rounded-full border-2 ${
          alti ? "border-mango bg-mango" : "border-cloud bg-black"
        }`}
        aria-hidden
      />
      <p className={`text-sm font-bold ${alti ? "text-mango" : ""}`}>
        {nombre}
        {alti && <span className="ml-1.5 rounded-full bg-mango px-2 py-0.5 text-[10px] text-black">Alti · Axion</span>}
      </p>
    </div>
  );
}
