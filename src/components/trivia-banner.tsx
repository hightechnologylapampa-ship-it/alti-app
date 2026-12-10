import Link from "next/link";
import { Gamepad2 } from "lucide-react";

/** Acceso a la Trivia Rutera (Inicio y Bitácora). */
export function TriviaBanner({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/trivia"
      className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border border-mango/40 bg-zeus p-4 transition active:scale-[0.98] ${className}`}
    >
      <span className="pointer-events-none absolute -top-10 -right-8 size-28 rounded-full bg-mango/25 blur-2xl" />
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mango text-black">
        <Gamepad2 className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">Trivia Rutera · 60 segundos</span>
        <span className="block text-xs text-muted">Jugá mientras cargás. El #1 de la semana gana premio en Alti.</span>
      </span>
      <span className="font-bold text-mango">Jugar →</span>
    </Link>
  );
}
