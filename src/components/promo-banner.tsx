import { getPromoBanner } from "@/lib/data";
import { PromoToast } from "./promo-toast";

/** Banner promocional de Inicio. El contenido se edita en Supabase (tabla promo_banner). */
export async function PromoBanner() {
  const promo = await getPromoBanner();
  if (!promo) return null;
  return <PromoToast promo={promo} />;
}
