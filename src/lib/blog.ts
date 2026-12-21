import { Marked } from "marked";
import bateria from "@/content/blog/cargar-celular-toda-la-noche-bateria";

/**
 * Blog estático: cada artículo es un archivo en src/content/blog/ con su texto en Markdown.
 * Para publicar uno nuevo: copiá un archivo existente, cambiá los datos y sumalo a `ALL` abajo.
 */
export type Post = {
  slug: string;
  /** Título visible en la página (h1). */
  title: string;
  /** <title> para Google; si falta se usa `title`. */
  seoTitle?: string;
  /** Meta descripción (~150 caracteres). También se usa en el listado. */
  description: string;
  /** Fecha de publicación, AAAA-MM-DD. */
  publishedAt: string;
  updatedAt?: string;
  keyword: string;
  keywords?: string[];
  category?: string;
  /**
   * Foto destacada opcional en public/blog/, en PNG o JPG (ej. "/blog/foto.png"): es la que se ve al compartir.
   * Sin foto se usa la portada generada con el título.
   */
  image?: string;
  /** Versión liviana (WebP) de la misma foto para mostrar en la página. Si falta se usa `image`. */
  imageWebp?: string;
  imageAlt?: string;
  /** Contenido en Markdown (con tablas). Los títulos de sección van con ##. */
  body: string;
};

const ALL: Post[] = [bateria];

/** Artículos del más nuevo al más viejo. */
export function getPosts(): Post[] {
  return [...ALL].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Imagen para compartir y para Google: la foto del artículo o la portada generada. */
export const shareImage = (post: Post) => post.image ?? `/blog/${post.slug}/portada`;

export function getPost(slug: string): Post | undefined {
  return ALL.find((p) => p.slug === slug);
}

/** Minutos de lectura a ~200 palabras por minuto. */
export function readingMinutes(post: Post): number {
  const words = post.body.replace(/[#*|>\-[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

const dateFmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso}T00:00:00Z`));

// Los links externos abren en otra pestaña; las tablas van envueltas para scrollear en pantallas chicas.
const md = new Marked({
  gfm: true,
  renderer: {
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href);
      return `<a href="${href}"${external ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
    },
  },
  hooks: {
    postprocess: (html) => html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, "</table></div>"),
  },
});

/** Convierte el Markdown del artículo a HTML. El contenido vive en el repo, no lo carga ningún usuario. */
export function renderBody(post: Post): string {
  return md.parse(post.body, { async: false });
}
