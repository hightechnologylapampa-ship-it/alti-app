import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Clock } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { formatDate, getPosts, readingMinutes } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Consejos de tecnología para el día a día y para la ruta: baterías, cargadores, audio y más, desde General Acha.",
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", url: "/blog", title: "Blog de Alti Tecnología" },
};

export default function BlogPage() {
  const posts = getPosts();
  return (
    <>
      <PageHeader eyebrow="Blog" title="Tecnología que se entiende">
        Lo que más nos preguntan en el mostrador, explicado en simple.
      </PageHeader>

      <ul className="space-y-3">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/blog/${p.slug}`}
              className="group block rounded-2xl border border-line bg-surface p-4 transition active:scale-[0.99] hover:border-brand/50"
            >
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-widest text-brand uppercase">
                <BookOpen className="size-3.5" />
                {p.category ?? "Artículo"}
              </div>
              <h2 className="mt-2 text-lg leading-snug font-bold">{p.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.description}</p>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="size-3.5" />
                  <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {readingMinutes(p)} min de lectura
                </span>
                <ArrowRight className="ml-auto size-4 text-brand transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
