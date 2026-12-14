"use client";

import { useEffect, useState } from "react";
import { STORE } from "./config";

/** ¿Está abierto el local ahora? Se calcula con la hora de Argentina, no la del teléfono. */
export function isOpenNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Argentina/Buenos_Aires", weekday: "short", hour: "numeric", minute: "numeric", hour12: false,
  }).formatToParts(date);
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find((p) => p.type === "weekday")!.value);
  const h = Number(parts.find((p) => p.type === "hour")!.value) % 24;
  const m = Number(parts.find((p) => p.type === "minute")!.value);
  const t = h + m / 60;
  return (STORE.openHours[wd] ?? []).some(([a, b]) => t >= a && t < b);
}

/** null mientras no se calculó (evita parpadeos en el render del servidor); después true/false, revisado cada minuto. */
export function useOpenNow() {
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
  return open;
}
