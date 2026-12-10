import { MapPin } from "lucide-react";
import { Hace } from "@/app/pasaporte/hace";
import type { Postal } from "@/lib/rincon";

// Inclinaciones suaves que se repiten: cada postal "apoyada" distinta.
const GIROS = ["-rotate-2", "rotate-1", "rotate-2", "-rotate-1", "rotate-[1.5deg]", "-rotate-[1.5deg]"];
const CINTAS = ["bg-mango/70", "bg-[#a3c26b]/70", "bg-cloud/70"];

/** Mosaico de postales tipo polaroid, de la más nueva a la más vieja. */
export function Polaroids({ postales }: { postales: Postal[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 px-1">
      {postales.map((p, i) => (
        <li key={p.id} id={`postal-${p.id}`} className={`relative ${GIROS[i % GIROS.length]}`}>
          {/* cinta adhesiva */}
          <span className={`absolute -top-2 left-1/2 z-10 h-4 w-12 -translate-x-1/2 rotate-[-4deg] rounded-[2px] ${CINTAS[i % CINTAS.length]} shadow-sm`} />
          <figure className="rounded-[3px] bg-[#fbf7ef] p-2 pb-2.5 text-zeus shadow-[0_8px_20px_-6px_rgb(0_0_0/0.7)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.foto_url}
              alt={`Postal de ${p.display_name}`}
              loading={i < 4 ? "eager" : "lazy"}
              decoding="async"
              className="aspect-square w-full rounded-[2px] bg-cloud/40 object-cover"
            />
            <figcaption className="mt-2">
              <p className="font-[family-name:var(--font-manuscrita)] text-[19px] leading-[1.1] font-medium break-words text-[#2b2018]">
                {p.saludo}
              </p>
              <p className="mt-1.5 truncate text-[11px] font-bold">— {p.display_name}</p>
              <p className="flex items-center gap-1 text-[10px] text-zeus/60">
                {p.origen && (
                  <>
                    <MapPin className="size-3 shrink-0 text-[#c25f00]" />
                    <span className="truncate">{p.origen}</span>
                    <span>·</span>
                  </>
                )}
                <span className="shrink-0"><Hace iso={p.created_at} /></span>
              </p>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
