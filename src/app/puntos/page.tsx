import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, LogOut, QrCode, Store, Trophy } from "lucide-react";
import { getRewards } from "@/lib/data";
import { getCurrentProfile, getMyLedger, getMyPasaporte, getMyRedemptions } from "@/lib/auth";
import { InsigniasGrid } from "@/components/insignias";
import { signOut } from "@/lib/actions";
import { LEVELS, POINT_RULES, levelFor } from "@/lib/gamification";
import { PULSO_RANKS, pulsoRankFor } from "@/lib/pulso";
import { Card, PageHeader, Pill, SectionTitle, Skeleton, shortDate } from "@/components/ui";
import { RedeemButton } from "./redeem-button";
import { ProfileForm } from "./profile-form";
import { CuponSection } from "./cupon";
import type { Profile, Reward } from "@/lib/types";

export const metadata: Metadata = { title: "Mis puntos" };

const REASON: Record<string, string> = {
  registro: "Bienvenida", compra: "Compra verificada", resena: "Reseña", comunidad: "Bitácora", pulso: "Pulso de la Ruta", trivia: "Trivia Rutera", pasaporte: "Pasaporte de Viajero", playlist: "Playlist de la 152", tips: "Tips de Viajeros", rincon: "Libro de visitas", auxilio: "Red de auxilio", canje: "Canje", ajuste: "Ajuste",
};

export default function PuntosPage() {
  return (
    <>
      <PageHeader eyebrow="Alti Puntos" title="Sumá en cada parada" />
      <Suspense fallback={<Skeleton className="h-44" />}>
        <Account />
      </Suspense>
      <Link href="/ranking" className="mt-3 flex items-center gap-3 rounded-2xl border border-points/40 bg-surface p-4 text-sm transition active:scale-[0.98]">
        <Trophy className="size-6 shrink-0 text-points" />
        <span className="flex-1"><span className="font-bold">Ranking de Alti Puntos</span><br /><span className="text-muted">Mirá en qué puesto estás esta semana.</span></span>
        <span className="font-bold text-points">Ver →</span>
      </Link>

      <SectionTitle title="Cómo sumar" />
      <Card className="divide-y divide-line p-0">
        {POINT_RULES.map((r) => (
          <div key={r.action} className="flex items-center justify-between px-4 py-3 text-sm">
            <span>{r.action}</span>
            <span className="font-bold text-points">{r.points}</span>
          </div>
        ))}
      </Card>

      <SectionTitle title="Niveles" />
      <ol className="grid grid-cols-2 gap-2">
        {LEVELS.map((l, i) => (
          <li key={l.name} className="rounded-2xl border border-line bg-surface/90 p-3">
            <p className="text-[11px] text-muted">Nivel {i + 1} · {l.min} pts</p>
            <p className="font-bold">{l.name}</p>
            <p className="mt-1 text-xs text-muted">{l.perk}</p>
          </li>
        ))}
      </ol>

      <SectionTitle title="Rangos del Pulso de la Ruta" href="/comunidad" cta="Ir al Pulso" />
      <p className="-mt-1 mb-3 text-xs text-muted">Suben con tus alertas confirmadas por otros viajeros.</p>
      <ol className="grid grid-cols-2 gap-2">
        {PULSO_RANKS.map((r) => (
          <li key={r.name} className="rounded-2xl border border-line bg-surface/90 p-3">
            <p className="text-[11px] text-muted">{r.min === 0 ? "Al empezar" : `${r.min} alertas validadas`}</p>
            <p className="font-bold">{r.name}</p>
          </li>
        ))}
      </ol>
    </>
  );
}

async function Account() {
  const profile = await getCurrentProfile();
  const rewards = await getRewards();
  if (!profile) {
    return (
      <>
        <Card className="text-center">
          <Trophy className="mx-auto size-10 text-points" />
          <p className="mt-3 font-bold">Creá tu cuenta y arrancá con 50 puntos</p>
          <p className="mt-1 text-sm text-muted">Sin contraseña, sólo tu email.</p>
          <Link href="/ingresar?next=/puntos" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-brand font-bold text-bg">
            Ingresar
          </Link>
        </Card>
        <RewardsList rewards={rewards} balance={null} />
      </>
    );
  }
  const [ledger, redemptions, pasaporte] = await Promise.all([getMyLedger(profile.id), getMyRedemptions(profile.id), getMyPasaporte(profile.id)]);
  return (
    <>
      <PointsCard profile={profile} />
      <CuponSection profile={profile} />
      <Link href="/canjear" className="mt-3 flex h-12 items-center justify-center gap-2 rounded-xl border border-brand/40 bg-brand/10 font-bold text-brand">
        <QrCode className="size-5" /> Sumar una compra
      </Link>
      {(profile.role === "staff" || profile.role === "admin") && (
        <Link href="/mostrador" className="mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 font-bold">
          <Store className="size-5" /> Panel del mostrador
        </Link>
      )}

      <SectionTitle title="Mis insignias de viajero" href="/pasaporte" cta="Pasaporte" />
      <InsigniasGrid mias={pasaporte.insignias} />

      {redemptions.length > 0 && (
        <>
          <SectionTitle title="Mis canjes" />
          <ul className="space-y-2">
            {redemptions.map((r) => (
              <li key={r.code} className="flex items-center justify-between rounded-2xl border border-line bg-surface/90 p-3 text-sm">
                <div>
                  <p className="font-bold">{r.reward?.title}</p>
                  <p className="font-mono text-xs text-brand">{r.code}</p>
                </div>
                <Pill tone={r.status === "entregado" ? "ok" : "points"}>{r.status}</Pill>
              </li>
            ))}
          </ul>
        </>
      )}

      <RewardsList rewards={rewards} balance={profile.points} />

      {ledger.length > 0 && (
        <>
          <SectionTitle title="Historial" />
          <Card className="divide-y divide-line p-0">
            {ledger.map((e) => (
              <div key={e.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span>
                  {REASON[e.reason] ?? e.reason} <span className="text-xs text-muted">· {shortDate(e.created_at)}</span>
                </span>
                <span className={`font-bold ${e.delta >= 0 ? "text-ok" : "text-danger"}`}>
                  {e.delta >= 0 ? "+" : ""}{e.delta}
                </span>
              </div>
            ))}
          </Card>
        </>
      )}

      <SectionTitle title="Mi perfil" />
      <ProfileForm profile={profile} />
      <form action={signOut} className="mt-3">
        <button className="flex w-full items-center justify-center gap-2 py-3 text-sm text-muted">
          <LogOut className="size-4" /> Cerrar sesión
        </button>
      </form>
      <p className="text-center text-xs text-muted">
        <Link href="/privacidad" className="underline underline-offset-4">Privacidad</Link> ·{" "}
        <Link href="/privacidad#eliminar-cuenta" className="underline underline-offset-4">Eliminar mi cuenta</Link>
      </p>
    </>
  );
}

function PointsCard({ profile }: { profile: Profile }) {
  const { current, next, progress } = levelFor(profile.lifetime_points);
  return (
    <div className="relative overflow-hidden rounded-3xl border border-mango/40 bg-zeus p-5">
      <div className="absolute -top-16 -right-16 size-48 rounded-full bg-mango/20 blur-3xl" />
      <p className="text-sm text-muted">Hola, {profile.display_name}</p>
      <p className="mt-2 text-5xl font-bold tracking-tight text-mango">{profile.points.toLocaleString("es-AR")}</p>
      <p className="text-xs text-muted">puntos disponibles</p>
      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="font-bold text-brand">{current.name}</span>
        {next && <span className="text-muted">{next.min - profile.lifetime_points} pts para {next.name}</span>}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <p className="mt-3 text-xs text-muted">
        Pulso de la Ruta: <span className="font-bold text-ink">{pulsoRankFor(profile.pulso_validados ?? 0).current.name}</span>
      </p>
    </div>
  );
}

function RewardsList({ rewards, balance }: { rewards: Reward[]; balance: number | null }) {
  return (
    <>
      <SectionTitle title="Canjeá tus puntos" />
      <ul className="space-y-2">
        {rewards.map((r) => (
          <li key={r.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/90 p-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{r.title}</p>
              <p className="text-xs text-muted">{r.description}</p>
              {r.aliado && (
                <Link href={`/aliados#aliado-${r.aliado.id}`} className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-mango">
                  <BadgeCheck className="size-3" /> Canjeable en {r.aliado.nombre}
                </Link>
              )}
              {r.stock !== null && <p className="mt-0.5 text-[11px] text-muted">Quedan {r.stock}</p>}
            </div>
            {balance === null ? (
              <span className="text-sm font-bold text-points">{r.cost}</span>
            ) : (
              <RedeemButton rewardId={r.id} cost={r.cost} disabled={balance < r.cost || r.stock === 0} />
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
