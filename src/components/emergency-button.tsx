"use client";

import { ChevronRight, LifeBuoy } from "lucide-react";
import { links } from "@/lib/config";
import { useOpenNow } from "@/lib/open-hours";

/**
 * "¿Emergencia en ruta?": abre WhatsApp con un mensaje listo.
 * - Local cerrado (domingos y fuera de horario): tarjeta destacada.
 * - Local abierto: no se muestra (ya se puede consultar en el mostrador).
 * `always="compact"` la muestra siempre en versión discreta (p. ej. en "Seguí tu ruta").
 */
export function EmergencyButton({ className = "", always }: { className?: string; always?: "compact" }) {
  const open = useOpenNow();

  if (always === "compact") {
    return (
      <a
        href={links.emergencia}
        target="_blank"
        rel="noopener"
        className={`flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-sm ${className}`}
      >
        <LifeBuoy className="size-4 shrink-0 text-danger" />
        <span className="flex-1">
          <span className="font-bold">¿Emergencia en ruta?</span>{" "}
          <span className="text-muted">Escribinos por WhatsApp</span>
        </span>
        <ChevronRight className="size-4 text-muted" />
      </a>
    );
  }

  if (open !== false) return null;

  return (
    <a
      href={links.emergencia}
      target="_blank"
      rel="noopener"
      className={`block rounded-2xl border border-danger/40 bg-danger/10 p-4 transition active:scale-[0.98] ${className}`}
    >
      <span className="flex items-center gap-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-danger/20 text-danger">
          <LifeBuoy className="size-5" />
        </span>
        <span className="flex-1">
          <span className="block font-bold">¿Emergencia en ruta? 🆘</span>
          <span className="block text-xs text-muted">El local está cerrado, pero te damos una mano.</span>
        </span>
      </span>
      <span className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
        <span className="rounded-full bg-surface-2 px-2 py-1">🔌 Un cargador sí o sí</span>
        <span className="rounded-full bg-surface-2 px-2 py-1">🛞 Inflador de neumáticos</span>
        <span className="rounded-full bg-surface-2 px-2 py-1">📱 Un celular para llamar</span>
      </span>
      <span className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-danger font-bold text-black">
        Escribir por WhatsApp
      </span>
    </a>
  );
}
