"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Coffee,
  Gift,
  Goal,
  Home,
  LayoutGrid,
  MapPin,
  MessagesSquare,
  Music,
  Route,
  Smartphone,
  Star,
  Stamp,
  Store,
  Trophy,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";

/** Las 5 pestañas fijas: lo que se usa en una parada de 10 minutos. */
const tabs = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/mapa", label: "Mapa", icon: MapPin },
  { href: "/puntos", label: "Puntos", icon: Trophy },
  { href: "/comunidad", label: "Bitácora", icon: MessagesSquare },
] as const;

/** Todo lo demás vive en "Más": una hoja que sube desde abajo. */
const more: { href: string; label: string; desc: string; icon: LucideIcon }[] = [
  { href: "/evento", label: "Prode", desc: "Partidos en vivo", icon: Goal },
  { href: "/rincon", label: "Rincón del Mate", desc: "Postales de viajeros", icon: Coffee },
  { href: "/opiniones", label: "Calificá", desc: "Opiná sobre la app", icon: Smartphone },
  { href: "/resenas", label: "Reseñas", desc: "Lo que dicen en Google", icon: Star },
  { href: "/pasaporte", label: "Pasaporte", desc: "Insignias de viajero", icon: Stamp },
  { href: "/ruta", label: "Estado de ruta", desc: "Pulso de la 152", icon: Route },
  { href: "/trivia", label: "Trivia rutera", desc: "Jugá y sumá", icon: Zap },
  { href: "/playlist", label: "Playlist 152", desc: "Música para el viaje", icon: Music },
  { href: "/novedades", label: "Beneficios", desc: "Novedades y descuentos", icon: Gift },
  { href: "/aliados", label: "Aliados y tips", desc: "Comer, baños, mate", icon: Store },
  { href: "/blog", label: "Blog", desc: "Consejos de tecnología", icon: BookOpen },
];

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

const itemCls = (active: boolean) =>
  `flex w-full flex-col items-center gap-1 pt-2.5 pb-1 text-[11px] font-medium transition-colors ${
    active ? "text-brand" : "text-muted hover:text-ink"
  }`;

export function BottomNav() {
  const pathname = usePathname();
  // La hoja recuerda en qué ruta se abrió: al navegar queda cerrada sola.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setOpenAt((typeof v === "function" ? v(open) : v) ? pathname : null);
  const moreActive = more.some((m) => isActive(pathname, m.href));

  // Cerrar con Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[999]" role="dialog" aria-modal="true" aria-label="Más secciones">
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div className="sheet-up absolute inset-x-0 bottom-0 mx-auto max-w-md rounded-t-3xl border-t border-line bg-zeus px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+5.5rem)]">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
            <div className="mb-3 flex items-center justify-between">
              <p className="font-bold">Más de Alti</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
                className="grid size-8 place-items-center rounded-full bg-surface-2 text-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <ul className="grid grid-cols-3 gap-2">
              {more.map(({ href, label, desc, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-full flex-col items-center rounded-2xl border p-3 text-center transition active:scale-[0.97] ${
                        active ? "border-brand/60 bg-brand/10" : "border-line bg-black/30"
                      }`}
                    >
                      <span className="grid size-10 place-items-center rounded-xl bg-brand/15 text-brand">
                        <Icon className="size-5" />
                      </span>
                      <span className="mt-2 text-xs leading-tight font-bold">{label}</span>
                      <span className="mt-0.5 text-[10.5px] leading-tight text-muted">{desc}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      <nav
        aria-label="Navegación principal"
        className="pb-safe fixed inset-x-0 bottom-0 z-[1000] border-t border-black bg-zeus/95 backdrop-blur-xl"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = !open && isActive(pathname, href);
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined} className={itemCls(active)}>
                  <Icon className="size-[22px]" strokeWidth={active ? 2.4 : 1.8} />
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-haspopup="dialog"
              className={itemCls(open || moreActive)}
            >
              <LayoutGrid className="size-[22px]" strokeWidth={open || moreActive ? 2.4 : 1.8} />
              Más
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
