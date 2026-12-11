import { getPromoBanners } from "@/lib/data";
import { PromoToast } from "./promo-toast";

/** Banners promocionales de Inicio. El contenido se edita en Supabase (tabla promo_banner). */
export async function PromoBanner() {
  const promos = await getPromoBanners();
  if (!promos.length) return null;
  return <PromoToast promos={promos} />;
}
