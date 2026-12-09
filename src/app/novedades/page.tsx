import type { Metadata } from "next";
import { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { getNews } from "@/lib/data";
import { PageHeader, Pill, Skeleton, SponsoredBadge, shortDate } from "@/components/ui";

export const metadata: Metadata = { title: "Novedades y beneficios" };

export default function NovedadesPage() {
  return (
    <>
      <PageHeader eyebrow="Novedades" title="Beneficios, lanzamientos y más">
        Mostrá esta pantalla en caja para aplicar el beneficio.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-64" />}>
        <NewsList />
      </Suspense>
    </>
  );
}

async function NewsList() {
  const news = await getNews(30);
  return (
    <ul className="space-y-3">
      {news.map((n) => (
        <li key={n.id} id={`n-${n.id}`} className="scroll-mt-4 rounded-2xl bg-offwhite p-4 text-black">
          <div className="flex items-center gap-2">
            <Pill tone={n.kind === "beneficio" ? "points" : "dark"}>
              {n.kind === "beneficio" ? "Beneficio" : n.kind === "lanzamiento" ? "Lanzamiento" : "Novedad"}
            </Pill>
            <span className="text-xs text-zeus/60">{shortDate(n.published_at)}</span>
            {n.highlight && <span className="ml-auto text-xl font-bold text-mango">{n.highlight}</span>}
          </div>
          {n.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={n.image_url} alt="" loading="lazy" className="mt-3 aspect-video w-full rounded-xl object-cover" />
          )}
          {n.aliado && (
            <div className="mt-3">
              <SponsoredBadge nombre={n.aliado.nombre} onLight />
            </div>
          )}
          <h2 className="mt-3 font-bold leading-snug">{n.title}</h2>
          <p className="mt-1 text-sm text-zeus/80">{n.body}</p>
          {n.aliado && (
            <a href={`/aliados#aliado-${n.aliado.id}`} className="mt-3 inline-block text-xs font-bold text-[#c25f00]">
              Ver comercio aliado →
            </a>
          )}
          {n.members_only && (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[#c25f00]">
              <Sparkles className="size-3.5" /> Exclusivo para miembros de la app
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
