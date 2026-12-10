import { INSIGNIAS, type MiInsignia } from "@/lib/pasaporte";
import { shortDate } from "@/components/ui";

/** Grilla de insignias del Pasaporte: las obtenidas a color, las otras "por desbloquear". */
export function InsigniasGrid({ mias }: { mias: MiInsignia[] | null }) {
  const got = new Map((mias ?? []).map((m) => [m.insignia, m.obtenida_at]));
  return (
    <ul className="grid grid-cols-2 gap-2">
      {INSIGNIAS.map((i) => {
        const at = got.get(i.id);
        return (
          <li
            key={i.id}
            className={`relative overflow-hidden rounded-2xl border p-3 ${at ? "border-mango/60 bg-mango/10" : "border-line bg-surface/90"}`}
          >
            <span
              className={`grid size-12 place-items-center rounded-full border-2 border-dashed text-2xl ${
                at ? "border-mango bg-black" : "border-line bg-surface-2 opacity-50 grayscale"
              }`}
              aria-hidden
            >
              {i.emoji}
            </span>
            <p className="mt-2 text-sm font-bold leading-tight">{i.nombre}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-muted">
              {at ? `Obtenida el ${shortDate(at)}` : i.como}
            </p>
            {at && <span className="absolute top-2 right-2 rounded-full bg-mango px-1.5 py-0.5 text-[10px] font-bold text-black">✓</span>}
          </li>
        );
      })}
    </ul>
  );
}
