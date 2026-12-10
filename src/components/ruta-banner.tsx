import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getRouteAlerts } from "@/lib/data";
import { ALERT_KIND } from "@/lib/pulso";

/** Acceso a /ruta con el conteo en vivo. Para el que frena 10 minutos: ¿qué hay más adelante? */
export async function RutaBanner({ className = "" }: { className?: string }) {
  const alerts = await getRouteAlerts();
  const emojis = [...new Set(alerts.map((a) => ALERT_KIND[a.kind]?.emoji ?? "⚠️"))].slice(0, 4);
  return (
    <Link
      href="/ruta"
      className={`flex items-center gap-3 rounded-2xl border border-mango/50 bg-zeus p-4 transition active:scale-[0.99] ${className}`}
    >
      <span className="relative flex size-2.5 shrink-0">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-mango opacity-75" />
        <span className="relative inline-flex size-2.5 rounded-full bg-mango" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">Estado de la Ruta 152</p>
        <p className="text-sm text-muted">
          {alerts.length === 0
            ? "Sin reportes activos · avisá si ves algo"
            : `${alerts.length} ${alerts.length === 1 ? "reporte activo" : "reportes activos"} de viajeros`}
        </p>
      </div>
      {emojis.length > 0 && <span className="text-xl leading-none" aria-hidden>{emojis.join(" ")}</span>}
      <ChevronRight className="size-5 shrink-0 text-mango" />
    </Link>
  );
}
