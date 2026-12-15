import Link from "next/link";
import { Suspense } from "react";
import { BatteryCharging, ChevronRight, Gift, MessageCircle, QrCode, ShieldCheck, Smartphone, Sparkles, Store } from "lucide-react";
import { getNews } from "@/lib/data";
import { getGoogleReviews } from "@/lib/google-reviews";
import { GoogleRatingSummary } from "@/components/google-reviews";
import { links } from "@/lib/config";
import { isDemo } from "@/lib/supabase/env";
import { Card, DemoNotice, Pill, SectionTitle, Skeleton, SponsoredBadge } from "@/components/ui";
import { OpenStatus } from "@/components/open-status";
import { EmergencyButton } from "@/components/emergency-button";
import { BrandLockup } from "@/components/logo";
import { BrandsStrip } from "@/components/brands-strip";
import { StoreInfo } from "@/components/store-info";
import { InstallPrompt } from "@/components/install-prompt";
import { TodayWeather } from "@/components/today-weather";
import { TriviaBanner } from "@/components/trivia-banner";
import { PlaylistBanner } from "@/components/playlist-banner";
import { KmComunidad } from "@/components/km-comunidad";
import { RutaBanner } from "@/components/ruta-banner";
import { RinconContador } from "@/components/rincon-contador";
import { RankingWidget } from "@/components/ranking-widget";
import { PromoBanner } from "@/components/promo-banner";
import { EventoBanner } from "@/components/evento-banner";


/**
 * INICIO — pensado para los primeros 10 segundos después de escanear el QR:
 * 1) dónde estoy y si está abierto, 2) beneficio inmediato, 3) cómo seguir viaje.
 * Todo es estático o viene del caché del servidor: carga instantánea.
 */
export default function Home() {
  return (
    <>
      <Suspense fallback={null}>
        <PromoBanner />
      </Suspense>

      <header className="-mx-4 -mt-4 flex items-center justify-between border-b border-zeus bg-black px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-4">
        <BrandLockup />
        <OpenStatus />
      </header>

      <EmergencyButton className="mt-3" />

      <Suspense fallback={null}>
        <EventoBanner className="mt-3" />
      </Suspense>

      <div className="mt-3">
        <TodayWeather />
      </div>

      <div className="mt-3">
        <Suspense fallback={<Skeleton className="h-[118px]" />}>
          <KmComunidad />
        </Suspense>
      </div>

      <section className="mt-4">
        <h1 className="text-[28px] leading-[1.1] font-bold tracking-tight">
          ¿Parando a cargar?
          <br />
          <span className="text-gradient">Llevate todo para seguir viaje.</span>
        </h1>
        <p className="mt-2 text-sm text-muted">
          Estamos en la Estación Axion de Ruta 152. Cargadores, cables, fundas, audio y soporte técnico en minutos.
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
        <QuickAction href="/aliados" icon={<Store className="size-5" />} title="Aliados y tips" desc="Dónde comer, baños, mate" tone="brand" />
      </section>

      <Suspense fallback={<Skeleton className="mt-3 h-[78px]" />}>
        <RutaBanner className="mt-3" />
      </Suspense>
      <Suspense fallback={<Skeleton className="mt-3 h-[84px]" />}>
        <RinconContador className="mt-3" />
      </Suspense>
      <Suspense fallback={<Skeleton className="mt-3 h-[140px]" />}>
        <RankingWidget className="mt-3" />
      </Suspense>
      <TriviaBanner className="mt-3" />
      <PlaylistBanner className="mt-3" />

      <Link href="/conocenos" className="relative mt-3 flex h-28 items-end overflow-hidden rounded-2xl border border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/conocenos/fachada-600.webp" alt="" className="absolute inset-0 size-full object-cover object-[50%_30%]" />
        <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <span className="relative flex w-full items-center justify-between p-4">
          <span>
            <span className="block font-bold">Conocé el local</span>
            <span className="block text-xs text-cloud">Fotos, marcas y cómo encontrarnos</span>
          </span>
          <span className="rounded-full bg-mango px-3 py-1.5 text-xs font-bold text-black">Ver</span>
        </span>
      </Link>

      <section className="mt-5">
        <InstallPrompt />
      </section>

      <SectionTitle title="Beneficios y novedades" href="/novedades" />
      <Suspense fallback={<Skeleton className="h-28" />}>
        <NewsStrip />
      </Suspense>

      <SectionTitle title="Marcas que comercializamos" />
      <BrandsStrip />

      <SectionTitle title="Lo que dicen nuestros clientes" href="/resenas" cta="Ver reseñas" />
      <Suspense fallback={<Skeleton className="h-20" />}>
        <RatingSummary />
      </Suspense>
      <Link
        href="/opiniones"
        className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-surface/90 p-4 transition active:scale-[0.98]"
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">
          <Smartphone className="size-5" />
        </span>
        <span className="flex-1">
          <span className="block font-bold">Calificá la app</span>
          <span className="block text-xs text-muted">Contanos qué te sirvió en el viaje</span>
        </span>
        <ChevronRight className="size-5 text-muted" />
      </Link>

      <SectionTitle title="Seguí tu ruta" />
      <StoreInfo />

      <section className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <Card className="flex items-start gap-2">
          <BatteryCharging className="mt-0.5 size-5 shrink-0 text-brand" />
          <p><span className="font-bold">Carga rápida</span><br /><span className="text-muted">Estación de carga gratis mientras esperás.</span></p>
        </Card>
        <Card className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" />
          <p><span className="font-bold">Garantía real</span><br /><span className="text-muted">Productos con factura y respaldo.</span></p>
        </Card>
      </section>

      <Card className="mt-3 overflow-hidden p-3">
        <div className="flex items-center justify-between px-1 pb-3">
          <p className="flex items-center gap-1.5 text-sm font-bold">
            <BatteryCharging className="size-4 text-brand" /> Estación de carga
          </p>
          <Pill tone="brand">Gratis</Pill>
        </div>
        <video
          className="mx-auto aspect-[9/16] w-full max-w-[300px] rounded-xl border border-line bg-black object-cover"
          src="/charging-station.mp4"
          poster="/charging-station.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Video de la estación de carga gratuita en el local"
        />
      </Card>

      <p className="mt-6 text-center text-xs text-muted">
        <Link href="/privacidad" className="underline underline-offset-4">Política de privacidad</Link>
      </p>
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
      <span className="mt-3 block font-bold">{title}</span>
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
          className="w-[78%] shrink-0 snap-start rounded-2xl bg-offwhite p-4 text-black"
        >
          <div className="flex items-center gap-2">
            <Pill tone={n.kind === "beneficio" ? "points" : "dark"}>
              {n.kind === "beneficio" ? "Beneficio" : n.kind === "lanzamiento" ? "Lanzamiento" : "Novedad"}
            </Pill>
            {n.highlight && <span className="ml-auto text-lg font-bold text-mango">{n.highlight}</span>}
          </div>
          {n.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={n.image_url} alt="" loading="lazy" className="mt-3 aspect-video w-full rounded-xl object-cover" />
          )}
          {n.aliado && (
            <div className="mt-2">
              <SponsoredBadge nombre={n.aliado.nombre} onLight />
            </div>
          )}
          <p className="mt-3 line-clamp-2 font-bold leading-snug">{n.title}</p>
          <p className="mt-1 line-clamp-2 text-xs text-zeus/70">{n.body}</p>
          {n.members_only && (
            <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-[#c25f00]">
              <Sparkles className="size-3" /> Exclusivo miembros
            </p>
          )}
        </Link>
      ))}
    </div>
  );
}

async function RatingSummary() {
  const data = await getGoogleReviews();
  return (
    <Link href="/resenas" className="block">
      <GoogleRatingSummary data={data} />
    </Link>
  );
}
