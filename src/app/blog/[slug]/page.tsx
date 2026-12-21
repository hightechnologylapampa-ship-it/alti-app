import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BatteryCharging, CalendarDays, ChevronRight, Clock, Globe, MapPin, MessageCircle } from "lucide-react";
import { SITE_URL, STORE, links } from "@/lib/config";
import { formatDate, getPost, getPosts, readingMinutes, renderBody, shareImage } from "@/lib/blog";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    // `absolute`: el título SEO ya está pensado completo, sin el sufijo " · Alti Tecnología".
    title: { absolute: post.seoTitle ?? post.title },
    description: post.description,
    keywords: [post.keyword, ...(post.keywords ?? [])],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.seoTitle ?? post.title,
      description: post.description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      locale: "es_AR",
      siteName: STORE.name,
      images: [{ url: shareImage(post), alt: post.imageAlt ?? post.title }],
    },
    twitter: { card: "summary_large_image", images: [shareImage(post)] },
  };
}

/** Sucursales para el cierre de cada artículo. */
const SHOPS = [
  {
    name: "Alti Tecnología",
    address: "Ruta Nacional 152 km 28.5 · Estación AXION",
    maps: links.googleMaps,
  },
  {
    name: "High Technology",
    address: "Don Bosco 585, General Acha",
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("High Technology, Don Bosco 585, General Acha, La Pampa")}`,
  },
];

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = `${SITE_URL}${shareImage(post)}`;
  const minutes = readingMinutes(post);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.description,
      image: [image],
      datePublished: post.publishedAt,
      dateModified: post.updatedAt ?? post.publishedAt,
      inLanguage: "es-AR",
      keywords: [post.keyword, ...(post.keywords ?? [])].join(", "),
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      author: { "@type": "Organization", name: STORE.name, url: SITE_URL },
      publisher: {
        "@type": "Organization",
        name: STORE.name,
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/icons/icon-512.png` },
      },
      timeRequired: `PT${minutes}M`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];

  return (
    <article>
      <script
        type="application/ld+json"
        // "<" escapado para que el JSON no pueda cerrar la etiqueta <script>.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <nav aria-label="Ruta de navegación" className="mb-4 text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-ink">Inicio</Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li>
            <Link href="/blog" className="hover:text-ink">Blog</Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li aria-current="page" className="line-clamp-1 max-w-[60%] text-cloud/70">
            {post.category ?? post.title}
          </li>
        </ol>
      </nav>

      <header>
        {post.category && <p className="text-xs font-bold tracking-widest text-brand uppercase">{post.category}</p>}
        <h1 className="mt-1 text-[26px] leading-[1.15] font-bold tracking-tight">{post.title}</h1>
        <div className="mt-3 flex items-center gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5" />
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {minutes} min de lectura
          </span>
        </div>
      </header>

      {post.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.imageWebp ?? post.image}
          alt={post.imageAlt ?? ""}
          width={1200}
          height={675}
          fetchPriority="high"
          className="mt-5 aspect-[16/9] w-full rounded-2xl border border-line object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={post.imageAlt ?? post.title}
          className="relative mt-5 grid aspect-[16/9] place-items-center overflow-hidden rounded-2xl border border-line bg-[radial-gradient(ellipse_at_30%_20%,rgb(255_143_21/0.35),transparent_60%),linear-gradient(160deg,#262422,#000)]"
        >
          <BatteryCharging className="size-20 text-mango drop-shadow-[0_0_24px_rgb(255_143_21/0.6)]" strokeWidth={1.4} />
          <span className="absolute bottom-3 left-4 text-[11px] font-bold tracking-widest text-cloud/70 uppercase">
            Alti · Blog
          </span>
        </div>
      )}

      <div className="prose-alti mt-6" dangerouslySetInnerHTML={{ __html: renderBody(post) }} />

      {/* CTA final: dónde encontrarnos */}
      <aside className="mt-8 rounded-2xl border border-brand/40 bg-brand/10 p-4">
        <p className="font-bold">¿Querés que lo veamos juntos?</p>
        <p className="mt-1 text-sm text-cloud">Pasá por cualquiera de nuestros locales en General Acha.</p>
        <ul className="mt-3 space-y-2">
          {SHOPS.map((s) => (
            <li key={s.name}>
              <a
                href={s.maps}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-3 rounded-xl bg-black/40 px-3 py-2.5 transition active:scale-[0.99]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/15 text-brand">
                  <MapPin className="size-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{s.name}</span>
                  <span className="block text-xs text-muted">{s.address}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a
            href={links.whatsapp}
            target="_blank"
            rel="noopener"
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-mango text-sm font-bold text-black"
          >
            <MessageCircle className="size-4" /> WhatsApp
          </a>
          <a
            href="https://www.hightechnology.com.ar"
            target="_blank"
            rel="noopener"
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-bold"
          >
            <Globe className="size-4" /> Tienda online
          </a>
        </div>
      </aside>

      <Link href="/blog" className="mt-6 block text-center text-sm font-medium text-brand">
        ← Más artículos del blog
      </Link>
    </article>
  );
}
