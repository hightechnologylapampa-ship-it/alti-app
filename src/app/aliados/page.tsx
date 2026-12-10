import type { Metadata } from "next";
import { Suspense } from "react";
import { BadgeCheck, Clock, ExternalLink, MapPin, MessageCircle, Navigation, Store } from "lucide-react";
import { getAliados, getRouteTips } from "@/lib/data";
import { getCurrentProfile, getMyTips } from "@/lib/auth";
import { PUNTOS_TIP } from "@/lib/playlist";
import { links, STORE } from "@/lib/config";
import { isDemo } from "@/lib/supabase/env";
import { AliadoLogo } from "@/components/aliado-logo";
import { Card, DemoNotice, PageHeader, Pill, Skeleton } from "@/components/ui";
import { TipForm } from "./tip-form";
import { TipsList } from "./tips-list";
import type { Aliado } from "@/lib/types";

export const metadata: Metadata = { title: "Comercios aliados y Tips de Viajeros" };

const sumate = `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hola Alti! Tengo un comercio y quiero sumarme como aliado en la app.")}`;

export default function AliadosPage() {
  return (
    <>
      <PageHeader eyebrow="Comercios aliados" title="Lo mejor de la ruta, recomendado por Alti">
        Comercios de la zona verificados por nosotros. Mostrá la app y aprovechá sus beneficios.
      </PageHeader>
      {isDemo && <div className="mb-4"><DemoNotice /></div>}
      <a href="#tips" className="mb-4 flex items-center justify-between rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
        <span>🧉 <span className="font-bold">Tips de Viajeros:</span> <span className="text-muted">dónde comer, baños, mate…</span></span>
        <span className="font-bold text-mango">Ver ↓</span>
      </a>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <List />
      </Suspense>
      <a
        href={sumate}
        target="_blank"
        rel="noopener"
        className="mt-6 flex items-center gap-3 rounded-2xl border border-dashed border-mango/60 p-4"
      >
        <Store className="size-6 shrink-0 text-mango" />
        <span className="text-sm">
          <span className="font-bold">¿Tenés un comercio en la zona?</span>
          <br />
          <span className="text-muted">Sumate como aliado y llegá a los viajeros que paran en Ruta 152.</span>
        </span>
      </a>

      <section id="tips" className="mt-8 scroll-mt-4">
        <p className="text-xs font-bold tracking-widest text-brand uppercase">De viajero a viajero</p>
        <h2 className="mt-1 text-xl font-bold tracking-tight">Tips de Viajeros</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Dónde comer bien, qué parador tiene los mejores baños, dónde comprar algo rico para el mate. Recomendaciones reales de la comunidad: nadie paga por aparecer acá.
        </p>
        <Suspense fallback={<Skeleton className="h-96" />}>
          <Tips />
        </Suspense>
      </section>
    </>
  );
}

async function Tips() {
  const [tips, profile] = await Promise.all([getRouteTips(), getCurrentProfile()]);
  const mio = profile ? await getMyTips(profile.id) : { utiles: [], mios: [] };
  return (
    <>
      <Card className="mb-5 border-mango/40">
        <TipForm loggedIn={!!profile} />
        <p className="mt-3 text-center text-[11px] text-muted">+{PUNTOS_TIP} Alti Puntos por tip (hasta 2 por día)</p>
      </Card>
      <TipsList tips={tips} utiles={mio.utiles} mios={mio.mios} loggedIn={!!profile} />
    </>
  );
}

async function List() {
  const aliados = await getAliados();
  if (!aliados.length) {
    return <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">Muy pronto vas a encontrar acá a nuestros comercios aliados.</p>;
  }
  return (
    <ul className="space-y-3">
      {aliados.map((a) => (
        <AliadoCard key={a.id} a={a} />
      ))}
    </ul>
  );
}

function AliadoCard({ a }: { a: Aliado }) {
  const hasLoc = a.lat !== null && a.lng !== null;
  return (
    <li id={`aliado-${a.id}`} className={`scroll-mt-4 rounded-2xl border bg-surface p-4 ${a.destacado_mapa ? "border-mango/60" : "border-line"}`}>
      <div className="flex gap-3">
        <AliadoLogo nombre={a.nombre} url={a.logo_url} />
        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight">{a.nombre}</p>
          <p className="text-xs capitalize text-muted">{a.rubro}</p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-mango px-2 py-0.5 text-[11px] font-bold text-black">
            <BadgeCheck className="size-3.5" /> Aliado verificado
          </span>
        </div>
        {a.destacado_mapa && <span className="self-start"><Pill tone="brand">En el mapa</Pill></span>}
      </div>
      {a.descripcion && <p className="mt-3 text-sm">{a.descripcion}</p>}
      <ul className="mt-3 space-y-1 text-xs text-muted">
        {a.horarios && <li className="flex items-center gap-1.5"><Clock className="size-3.5 text-mango" /> {a.horarios}</li>}
        {a.direccion && <li className="flex items-center gap-1.5"><MapPin className="size-3.5 text-mango" /> {a.direccion}</li>}
      </ul>
      <div className="mt-3 flex gap-2 text-xs font-bold [&>a]:flex-1">
        {a.whatsapp ? (
          <a href={`https://wa.me/${a.whatsapp}`} target="_blank" rel="noopener" className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-mango text-black">
            <MessageCircle className="size-4" /> WhatsApp
          </a>
        ) : null}
        {a.link ? (
          <a href={a.link} target="_blank" rel="noopener" className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-surface-2">
            <ExternalLink className="size-4 text-mango" /> Ver más
          </a>
        ) : null}
        {hasLoc ? (
          <a href={links.directionsTo(a.lat!, a.lng!)} target="_blank" rel="noopener" className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-surface-2">
            <Navigation className="size-4 text-mango" /> Llegar
          </a>
        ) : null}
      </div>
    </li>
  );
}
