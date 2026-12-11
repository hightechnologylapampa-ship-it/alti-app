import { getEventos } from "@/lib/data";
import { EventoBannerCard } from "./evento-banner-card";

/** Banner de evento en vivo en Inicio (partidos, fechas especiales). Se carga en Supabase → tabla eventos. */
export async function EventoBanner({ className = "" }: { className?: string }) {
  const eventos = await getEventos();
  if (!eventos.length) return null;
  return <EventoBannerCard eventos={eventos} className={className} />;
}
