"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coffee, Home, MapPin, MessagesSquare, Smartphone, Star, Trophy } from "lucide-react";

const items = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/mapa", label: "Mapa", icon: MapPin },
  { href: "/comunidad", label: "Bitácora", icon: MessagesSquare },
  { href: "/rincon", label: "Rincón", icon: Coffee },
  { href: "/resenas", label: "Reseñas", icon: Star },
  { href: "/opiniones", label: "Calificá", icon: Smartphone },
  { href: "/puntos", label: "Puntos", icon: Trophy },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegación principal"
      className="pb-safe fixed inset-x-0 bottom-0 z-[1000] border-t border-black bg-zeus/95 backdrop-blur-xl"
    >
      <ul className="mx-auto grid max-w-md grid-cols-7">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1 pt-2.5 pb-1 text-[10.5px] font-medium transition-colors ${
                  active ? "text-brand" : "text-muted hover:text-ink"
                }`}
              >
                <Icon className="size-[22px]" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
