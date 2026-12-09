"use client";

import { useEffect, useState } from "react";

/**
 * Indicador "Abierto/Cerrado" calculado en el navegador (hora de Argentina).
 * Ajustá los horarios en OPEN_HOURS (0 = domingo).
 */
const OPEN_HOURS: Record<number, [number, number][]> = {
  0: [[9, 13], [17, 21]], // domingo
  1: [[9, 24]], 2: [[9, 24]], 3: [[9, 24]], 4: [[9, 24]], 5: [[9, 24]], 6: [[9, 24]],
};

function isOpenNow() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Argentina/Buenos_Aires", weekday: "short", hour: "numeric", minute: "numeric", hour12: false,
  }).formatToParts(new Date());
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find((p) => p.type === "weekday")!.value);
  const h = Number(parts.find((p) => p.type === "hour")!.value) % 24;
  const m = Number(parts.find((p) => p.type === "minute")!.value);
  const t = h + m / 60;
  return (OPEN_HOURS[wd] ?? []).some(([a, b]) => t >= a && t < b);
}

export function OpenStatus() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const tick = () => setOpen(isOpenNow());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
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
