import type { Metadata } from "next";
import { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { getNews } from "@/lib/data";
import { PageHeader, Pill, Skeleton, shortDate } from "@/components/ui";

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
        <li key={n.id} id={`n-${n.id}`} className="scroll-mt-4 rounded-2xl border border-line bg-surface/90 p-4">
          <div className="flex items-center gap-2">
            <Pill tone={n.kind === "beneficio" ? "points" : "brand"}>
              {n.kind === "beneficio" ? "Beneficio" : n.kind === "lanzamiento" ? "Lanzamiento" : "Novedad"}
            </Pill>
            <span className="text-xs text-muted">{shortDate(n.published_at)}</span>
            {n.highlight && <span className="ml-auto text-xl font-black text-points">{n.highlight}</span>}
          </div>
          {n.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={n.image_url} alt="" loading="lazy" className="mt-3 aspect-video w-full rounded-xl object-cover" />
          )}
          <h2 className="mt-3 font-semibold leading-snug">{n.title}</h2>
          <p className="mt-1 text-sm text-muted">{n.body}</p>
          {n.members_only && (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-points">
              <Sparkles className="size-3.5" /> Exclusivo para miembros de la app
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
