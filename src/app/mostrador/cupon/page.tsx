import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, Clock, ShieldAlert, Ticket } from "lucide-react";
import { getCurrentProfile } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { estadoCupon, verificarToken, type CuponStaff } from "@/lib/cupones";
import { Card, PageHeader, Pill, Skeleton } from "@/components/ui";
import { CanjearCuponForm } from "./canjear-form";

export const metadata: Metadata = { title: "Validar cupón", robots: { index: false } };

/** Lo abre el staff al escanear el QR del cliente (vía /api/cupones/validar). */
export default function CuponPage({ searchParams }: PageProps<"/mostrador/cupon">) {
  return (
    <>
      <PageHeader eyebrow="Sólo personal" title="Validar cupón" />
      <Suspense fallback={<Skeleton className="h-56" />}>
        <Validar searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const hora = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

async function Validar({ searchParams }: { searchParams: PageProps<"/mostrador/cupon">["searchParams"] }) {
  const sp = await searchParams;
  const token = typeof sp.code === "string" ? sp.code.slice(0, 64) : "";
  const profile = await getCurrentProfile();
  if (!profile || (profile.role !== "staff" && profile.role !== "admin")) {
    const next = `/mostrador/cupon?code=${encodeURIComponent(token)}`;
    return (
      <Card className="space-y-3 text-sm">
        <p className="text-muted">Para validar cupones ingresá con tu cuenta del personal de Alti.</p>
        <Link href={`/ingresar?next=${encodeURIComponent(next)}`} className="flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
          Ingresar
        </Link>
      </Card>
    );
  }

  const code = verificarToken(token);
  if (!code) return <Problema titulo="QR inválido" texto="La firma del cupón no coincide: puede estar adulterado o mal copiado. No apliques el descuento." />;

  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("ver_cupon", { p_code: code });
  const c = (data as CuponStaff[] | null)?.[0];
  if (error || !c) return <Problema titulo="Cupón inexistente" texto={error?.message ?? "No encontramos este cupón."} />;

  const estado = estadoCupon(c);
  const sinPuntos = c.user_points < c.points_cost;
  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 font-bold"><Ticket className="size-5 text-mango" /> {c.discount_pct}% de descuento</p>
          <Pill tone={estado === "vigente" ? "ok" : "muted"}>{estado}</Pill>
        </div>
        <dl className="grid grid-cols-2 gap-y-1 text-sm">
          <dt className="text-muted">Cliente</dt><dd className="text-right font-bold">{c.display_name}</dd>
          <dt className="text-muted">Puntos del cliente</dt><dd className={`text-right font-bold ${sinPuntos ? "text-danger" : "text-points"}`}>{c.user_points}</dd>
          <dt className="text-muted">Costo</dt><dd className="text-right">{c.points_cost} pts</dd>
          <dt className="text-muted">Vence</dt><dd className="text-right">{hora(c.expires_at)}</dd>
          {c.used_at && (<><dt className="text-muted">Usado</dt><dd className="text-right">{hora(c.used_at)}</dd></>)}
        </dl>
        <p className="font-mono text-xs text-muted">{c.code}</p>
      </Card>

      {estado === "vigente" && !sinPuntos && <CanjearCuponForm token={token} pct={c.discount_pct} />}
      {estado === "usado" && <Problema titulo="Ya fue usado" texto="Este cupón ya se canjeó. No apliques el descuento de nuevo." icon="ok" />}
      {estado === "vencido" && <Problema titulo="Vencido" texto="Pasaron las 24 horas. El cliente puede generar uno nuevo desde la app." icon="clock" />}
      {estado === "vigente" && sinPuntos && <Problema titulo="Puntos insuficientes" texto="El cliente gastó sus puntos después de generar el cupón." />}

      <Link href="/mostrador" className="block text-center text-sm text-muted underline underline-offset-4">Volver al panel</Link>
    </div>
  );
}

function Problema({ titulo, texto, icon = "alert" }: { titulo: string; texto: string; icon?: "alert" | "ok" | "clock" }) {
  const Icon = icon === "ok" ? BadgeCheck : icon === "clock" ? Clock : ShieldAlert;
  return (
    <Card className="flex gap-3 border-danger/40 text-sm">
      <Icon className="size-6 shrink-0 text-danger" />
      <div>
        <p className="font-bold">{titulo}</p>
        <p className="mt-1 text-muted">{texto}</p>
      </div>
    </Card>
  );
}
