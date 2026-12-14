"use client";

import { useOpenNow } from "@/lib/open-hours";

/**
 * Indicador "Abierto/Cerrado" calculado en el navegador (hora de Argentina).
 * Los horarios se ajustan en STORE.openHours (src/lib/config.ts).
 */
export function OpenStatus() {
  const open = useOpenNow();
  if (open === null) return <span className="inline-block h-6 w-24 rounded-full bg-surface-2" />;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
        open ? "bg-ok/15 text-ok" : "bg-danger/15 text-danger"
      }`}
    >
      <span className={`size-1.5 rounded-full ${open ? "bg-ok animate-pulse" : "bg-danger"}`} />
      {open ? "Abierto ahora" : "Cerrado ahora"}
    </span>
  );
}
