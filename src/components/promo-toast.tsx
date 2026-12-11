"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Gift, X } from "lucide-react";
import type { PromoBanner } from "@/lib/types";

const DURACION_MS = 4000; // tiempo en pantalla
const DEMORA_MS = 500; // deja pintar Inicio antes de entrar
const SALIDA_MS = 300; // dura la animación de salida
const KEY = "alti-promo-visto";

type Fase = "oculto" | "visible" | "saliendo";

/**
 * Aviso superpuesto arriba (no modal: el resto de la pantalla sigue usable).
 * Entra, dura 4 s y se va solo. Una vez por sesión: volver a Inicio no lo repite.
 */
export function PromoToast({ promo }: { promo: PromoBanner }) {
  const [fase, setFase] = useState<Fase>("oculto");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const id = String(promo.id);
    try {
      if (sessionStorage.getItem(KEY) === id) return;
    } catch {
      // Navegación privada sin storage: se muestra igual.
    }
    const t = timers.current;
    t.push(window.setTimeout(() => {
      try { sessionStorage.setItem(KEY, id); } catch {}
      setFase("visible");
    }, DEMORA_MS));
    t.push(window.setTimeout(() => setFase("saliendo"), DEMORA_MS + DURACION_MS));
    t.push(window.setTimeout(() => setFase("oculto"), DEMORA_MS + DURACION_MS + SALIDA_MS));
    return () => t.splice(0).forEach(clearTimeout);
  }, [promo.id]);

  function cerrar() {
    timers.current.splice(0).forEach(clearTimeout);
    setFase("saliendo");
    timers.current.push(window.setTimeout(() => setFase("oculto"), SALIDA_MS));
  }

  if (fase === "oculto") return null;

  let contenido = (
    <>
      {promo.imagen_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={promo.imagen_url} alt="" className="size-16 shrink-0 rounded-xl border border-line bg-black object-cover" />
      ) : (
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-mango/15 text-2xl leading-none text-mango" aria-hidden>
          {promo.emoji || <Gift className="size-6" />}
        </span>
      )}
      <span className="min-w-0 flex-1 pr-6">
        <span className="block text-[11px] font-bold tracking-wider text-mango uppercase">Oferta Alti</span>
        <span className="block font-bold leading-snug">{promo.titulo}</span>
        {promo.descripcion && <span className="mt-0.5 block line-clamp-2 text-xs text-muted">{promo.descripcion}</span>}
      </span>
    </>
  );

  // Modo "solo imagen": el diseño completo es el banner (12:5), el título queda como texto alternativo.
  const soloImagen = promo.solo_imagen && !!promo.imagen_url;
  if (soloImagen) {
    contenido = (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={promo.imagen_url!} alt={promo.titulo} className="block aspect-[12/5] w-full bg-black object-cover" />
    );
  }

  const cls = soloImagen ? "block" : "flex items-center gap-3 p-3";
  const link = promo.link_url;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[1200] mx-auto max-w-md px-3 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto relative overflow-hidden rounded-2xl border border-mango/60 bg-zeus/95 shadow-[0_12px_40px_-8px_rgb(255_143_21/0.35)] backdrop-blur-xl ${
          fase === "saliendo" ? "promo-out" : "promo-in"
        }`}
      >
        {link ? (
          link.startsWith("/") ? (
            <Link href={link} onClick={cerrar} className={cls}>{contenido}</Link>
          ) : (
            <a href={link} target="_blank" rel="noopener" onClick={cerrar} className={cls}>{contenido}</a>
          )
        ) : (
          <div className={cls}>{contenido}</div>
        )}
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar oferta"
          className={`absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full transition active:scale-90 ${
            soloImagen ? "bg-black/60 text-offwhite backdrop-blur" : "text-muted hover:bg-white/10 hover:text-ink"
          }`}
        >
          <X className="size-4" />
        </button>
        {/* Barra de tiempo restante */}
        <span
          aria-hidden
          className="promo-timer absolute bottom-0 left-0 h-0.5 w-full origin-left bg-mango"
          style={{ animationDuration: `${DURACION_MS}ms` }}
        />
      </div>
    </div>
  );
}
