import { ImageResponse } from "next/og";
import { getPost, getPosts } from "@/lib/blog";

export const alt = "Blog de Alti Tecnología";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

/** Portada para compartir (WhatsApp, redes, Google) generada con el título del artículo. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#fdfdfd",
          background: "radial-gradient(ellipse at 15% 0%, rgba(255,143,21,0.45), transparent 60%), linear-gradient(160deg, #262422, #000000)",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: 4, color: "#ff8f15" }}>
          {`ALTI TECNOLOGÍA · BLOG${post?.category ? ` · ${post.category.toUpperCase()}` : ""}`}
        </div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{post?.title ?? "Blog"}</div>
        <div style={{ display: "flex", fontSize: 26, color: "#ccc4b9" }}>Ruta 152 km 28.5 · Estación AXION · General Acha</div>
      </div>
    ),
    size,
  );
}
