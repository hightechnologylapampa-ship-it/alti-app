import type { Metadata } from "next";
import { Suspense } from "react";
import { Banknote, Bed, Car, Fuel, HeartPulse, Landmark, Navigation, Utensils, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { getAliados, getPois } from "@/lib/data";
import { AliadoLogo } from "@/components/aliado-logo";
import { links, STORE } from "@/lib/config";
import { Card, PageHeader, Skeleton } from "@/components/ui";
import { MapLoader } from "@/components/map-loader";
import type { Poi } from "@/lib/types";

export const metadata: Metadata = { title: "Mapa del viajero" };

const ICONS: Record<string, LucideIcon> = {
  combustible: Fuel, comida: Utensils, salud: HeartPulse, dinero: Banknote,
  alojamiento: Bed, auto: Car, turismo: Landmark,
};

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function fmtDist(km: number) {
  return km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toFixed(1)} km`;
}

export default function MapaPage() {
  return (
    <>
      <PageHeader eyebrow="Mapa del viajero" title="Estamos al lado de la Axion">
        {STORE.address}
      </PageHeader>

      <div className="grid grid-cols-2 gap-2">
        <a href={links.googleMaps} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-bg">
          <Navigation className="size-4" /> Google Maps
        </a>
        <a href={links.waze} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 text-sm font-bold">
          <Car className="size-4 text-brand" /> Abrir en Waze
        </a>
      </div>

      <Suspense fallback={<Skeleton className="mt-4 h-72" />}>
        <MapAndList />
      </Suspense>
    </>
  );
}

async function MapAndList() {
  const [pois, aliados] = await Promise.all([getPois(), getAliados()]);
  const destacados = aliados.filter((a) => a.destacado_mapa && a.lat !== null && a.lng !== null);
  const sorted = [...pois].sort((a, b) => distanceKm(STORE, a) - distanceKm(STORE, b));
  return (
    <>
      <div className="mt-4 h-72 overflow-hidden rounded-2xl border border-line">
        <MapLoader store={{ lat: STORE.lat, lng: STORE.lng, name: STORE.name }} pois={pois} aliados={destacados} />
      </div>

      {destacados.length > 0 && (
        <>
          <div className="mt-6 mb-3 flex items-baseline justify-between">
            <h2 className="text-base font-bold">Comercios aliados</h2>
            <Link href="/aliados" className="text-sm font-medium text-brand">Ver todos</Link>
          </div>
          <ul className="space-y-2">
            {destacados.map((a) => (
              <li key={a.id} className="flex items-center gap-3 rounded-2xl border border-mango/50 bg-surface p-3">
                <AliadoLogo nombre={a.nombre} url={a.logo_url} className="size-10" />
                <Link href={`/aliados#aliado-${a.id}`} className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{a.nombre}</p>
                  <p className="truncate text-xs text-muted">{fmtDist(distanceKm(STORE, { lat: a.lat!, lng: a.lng! }))} · Aliado verificado</p>
                </Link>
                <a href={links.directionsTo(a.lat!, a.lng!)} target="_blank" rel="noopener" aria-label={`Cómo llegar a ${a.nombre}`} className="grid size-10 place-items-center rounded-xl bg-mango text-black">
                  <Navigation className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-6 mb-3 text-base font-bold">Cerca tuyo</h2>
      <ul className="space-y-2">
        {sorted.map((p) => (
          <PoiRow key={p.id} poi={p} />
        ))}
      </ul>
      <Card className="mt-4 text-xs text-muted">
        ¿Emergencia en ruta? Llamá al <a className="font-bold text-ink" href="tel:911">911</a> · Policía Vial / asistencia mecánica: consultanos en el local.
      </Card>
    </>
  );
}

function PoiRow({ poi }: { poi: Poi }) {
  const Icon = ICONS[poi.category] ?? Landmark;
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-line bg-surface/90 p-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-brand">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{poi.name}</p>
        <p className="truncate text-xs text-muted">
          {fmtDist(distanceKm(STORE, poi))} · {poi.description}
        </p>
      </div>
      <a
        href={links.directionsTo(poi.lat, poi.lng)}
        target="_blank"
        rel="noopener"
        aria-label={`Cómo llegar a ${poi.name}`}
        className="grid size-10 place-items-center rounded-xl bg-brand/15 text-brand"
      >
        <Navigation className="size-4" />
      </a>
    </li>
  );
}
