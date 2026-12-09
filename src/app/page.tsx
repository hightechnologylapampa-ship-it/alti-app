import Link from "next/link";
import { Suspense } from "react";
import { BatteryCharging, Car, ChevronRight, Gift, MessageCircle, Navigation, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import { getNews, getReviewStats } from "@/lib/data";
import { links, STORE } from "@/lib/config";
import { isDemo } from "@/lib/supabase/env";
import { Card, DemoNotice, Pill, SectionTitle, Skeleton, Stars } from "@/components/ui";
import { OpenStatus } from "@/components/open-status";
import { InstallPrompt } from "@/components/install-prompt";


/**
 * INICIO — pensado para los primeros 10 segundos después de escanear el QR:
 * 1) dónde estoy y si está abierto, 2) beneficio inmediato, 3) cómo seguir viaje.
 * Todo es estático o viene del caché del servidor: carga instantánea.
 */
export default function Home() {
  return (
    <>
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-2 font-black text-bg">
            A
          </div>
          <div className="leading-tight">
            <p className="font-bold tracking-tight">{STORE.name}</p>
            <p className="text-xs text-muted">{STORE.city}</p>
          </div>
        </div>
        <OpenStatus />
      </header>

      <section className="mt-6">
        <h1 className="text-[28px] leading-[1.1] font-bold tracking-tight">
          ¿Parando a cargar?
          <br />
          <span className="text-gradient">Llevate todo para seguir viaje.</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          Estamos al lado de la Axion. Cargadores, cables, fundas, audio y soporte técnico en minutos.
        </p>
      </section>

      {isDemo && (
        <div className="mt-4">
          <DemoNotice />
        </div>
      )}

      {/* Acciones rápidas: lo que se usa en una parada de 10 minutos */}
      <section className="mt-5 grid grid-cols-2 gap-3">
        <QuickAction href="/novedades" icon={<Gift className="size-5" />} title="Beneficios" desc="Descuentos de hoy" tone="points" />
        <QuickAction href="/canjear" icon={<QrCode className="size-5" />} title="Sumar puntos" desc="Escaneá tu ticket" tone="brand" />
        <QuickAction href={links.whatsapp} external icon={<MessageCircle className="size-5" />} title="Consultar" desc="Por WhatsApp" tone="ok" />
        <QuickAction href="/mapa" icon={<Navigation className="size-5" />} title="Cerca tuyo" desc="Mapa útil" tone="brand" />
      </section>

      <section className="mt-5">
        <InstallPrompt />
      </section>

      <SectionTitle title="Beneficios y novedades" href="/novedades" />
      <Suspense fallback={<Skeleton className="h-28" />}>
        <NewsStrip />
      </Suspense>

      <SectionTitle title="Lo que dicen los viajeros" href="/resenas" cta="Reseñas" />
      <Suspense fallback={<Skeleton className="h-20" />}>
        <RatingSummary />
      </Suspense>

      <SectionTitle title="Seguí tu ruta" />
      <Card className="space-y-3">
        <p className="text-sm text-muted">{STORE.address}</p>
        <div className="grid grid-cols-2 gap-2">
          <a href={links.googleMaps} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
            <Navigation className="size-4 text-brand" /> Google Maps
          </a>
          <a href={links.waze} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-semibold">
            <Car className="size-4 text-brand" /> Waze
          </a>
        </div>
        <ul className="divide-y divide-line text-sm">
          {STORE.hours.map((h) => (
            <li key={h.days} className="flex justify-between py-2">
              <span className="text-muted">{h.days}</span>
              <span className="font-medium">{h.time}</span>
            </li>
          ))}
        </ul>
      </Card>

      <section className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <Card className="flex items-start gap-2">
          <BatteryCharging className="mt-0.5 size-5 shrink-0 text-brand" />
          <p><span className="font-semibold">Carga rápida</span><br /><span className="text-muted">Te prestamos enchufe mientras esperás.</span></p>
        </Card>
        <Card className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" />
          <p><span className="font-semibold">Garantía real</span><br /><span className="text-muted">Productos con factura y respaldo.</span></p>
        </Card>
      </section>
    </>
  );
}

function QuickAction({ href, icon, title, desc, tone, external }: {
  href: string; icon: React.ReactNode; title: string; desc: string; tone: "brand" | "points" | "ok"; external?: boolean;
}) {
  const tones = { brand: "bg-brand/15 text-brand", points: "bg-points/15 text-points", ok: "bg-ok/15 text-ok" };
  const inner = (
    <>
      <span className={`grid size-10 place-items-center rounded-xl ${tones[tone]}`}>{icon}</span>
      <span className="mt-3 block font-semibold">{title}</span>
      <span className="block text-xs text-muted">{desc}</span>
    </>
  );
  const cls = "rounded-2xl border border-line bg-surface/90 p-4 transition active:scale-[0.98]";
  return external ? (
    <a href={href} target="_blank" rel="noopener" className={cls}>{inner}</a>
  ) : (
    <Link href={href} className={cls}>{inner}</Link>
  );
}

async function NewsStrip() {
  const news = await getNews(5);
  if (!news.length) return <p className="text-sm text-muted">Pronto vas a ver novedades acá.</p>;
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {news.map((n) => (
        <Link
          key={n.id}
          href={`/novedades#n-${n.id}`}
          className="w-[78%] shrink-0 snap-start rounded-2xl border border-line bg-gradient-to-br from-surface-2 to-surface p-4"
        >
          <div className="flex items-center gap-2">
            <Pill tone={n.kind === "beneficio" ? "points" : "brand"}>
              {n.kind === "beneficio" ? "Beneficio" : n.kind === "lanzamiento" ? "Lanzamiento" : "Novedad"}
            </Pill>
            {n.highlight && <span className="ml-auto text-lg font-black text-points">{n.highlight}</span>}
          </div>
          <p className="mt-3 line-clamp-2 font-semibold leading-snug">{n.title}</p>
          <p className="mt-1 line-clamp-2 text-xs text-muted">{n.body}</p>
          {n.members_only && (
            <p className="mt-2 flex items-center gap-1 text-[11px] text-points">
              <Sparkles className="size-3" /> Exclusivo miembros
            </p>
          )}
        </Link>
      ))}
    </div>
  );
}

async function RatingSummary() {
  const s = await getReviewStats();
  return (
    <Link href="/resenas" className="flex items-center gap-4 rounded-2xl border border-line bg-surface/90 p-4">
      <p className="text-4xl font-black tracking-tight">{s.avg_service ?? "–"}</p>
      <div className="flex-1 text-sm">
        <Stars value={Number(s.avg_service ?? 0)} />
        <p className="mt-1 text-muted">{s.total} reseñas verificadas de compras reales</p>
      </div>
      <ChevronRight className="size-5 text-muted" />
    </Link>
  );
}
