"use client";

import { useEffect, useState } from "react";
import { haceCuanto } from "@/lib/pasaporte";

/** "hace 5 min": se calcula en el celular (y se actualiza cada minuto). */
export function Hace({ iso }: { iso: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const first = setTimeout(() => setNow(Date.now()), 0);
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => { clearTimeout(first); clearInterval(id); };
  }, []);
  return <time dateTime={iso}>{now === null ? " " : haceCuanto(iso, now)}</time>;
}
