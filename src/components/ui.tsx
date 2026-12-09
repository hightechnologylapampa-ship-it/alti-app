import Link from "next/link";
import { Star, BadgeCheck } from "lucide-react";
import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-surface p-4 ${className}`}>{children}</div>;
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-5">
      {eyebrow && <p className="text-xs font-bold tracking-widest text-brand uppercase">{eyebrow}</p>}
      <h1 className="mt-1 text-2xl font-bold tracking-tight">{title}</h1>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </header>
  );
}

export function SectionTitle({ title, href, cta }: { title: string; href?: string; cta?: string }) {
  return (
    <div className="mt-7 mb-3 flex items-baseline justify-between">
      <h2 className="text-base font-bold">{title}</h2>
      {href && (
        <Link href={href} className="text-sm font-medium text-brand">
          {cta ?? "Ver todo"}
        </Link>
      )}
    </div>
  );
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i <= Math.round(value) ? "fill-mango text-mango" : "fill-cloud/40 text-cloud/40"}
        />
      ))}
    </span>
  );
}

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ok/10 px-2 py-0.5 text-[11px] font-medium text-ok">
      <BadgeCheck className="size-3.5" /> Compra verificada
    </span>
  );
}

export function Pill({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "brand" | "points" | "ok" | "dark" }) {
  const tones = {
    muted: "bg-surface-2 text-muted",
    brand: "bg-brand/15 text-brand",
    points: "bg-mango text-black",
    ok: "bg-ok/15 text-ok",
    dark: "bg-black text-offwhite",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tones[tone]}`}>{children}</span>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-surface-2/70 ${className}`} />;
}

export function DemoNotice() {
  return (
    <p className="rounded-xl border border-mango/40 bg-mango/10 px-3 py-2 text-xs text-mango">
      Modo demo: novedades y comunidad con datos de ejemplo. Conectá Supabase para activar cuentas y puntos.
    </p>
  );
}

const fmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "America/Argentina/Buenos_Aires" });
export function shortDate(iso: string) {
  return fmt.format(new Date(iso));
}

const fmtLong = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Argentina/Buenos_Aires" });
export function longDate(iso: string) {
  return fmtLong.format(new Date(iso));
}

/** Badge para contenido pago de un comercio aliado. */
export function SponsoredBadge({ nombre, onLight = false }: { nombre: string; onLight?: boolean }) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 truncate rounded-full border px-2 py-0.5 text-[11px] font-bold ${
        onLight ? "border-black/20 text-zeus" : "border-mango/50 text-mango"
      }`}
    >
      Patrocinado · {nombre}
    </span>
  );
}
