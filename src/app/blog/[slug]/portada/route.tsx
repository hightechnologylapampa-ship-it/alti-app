import { ImageResponse } from "next/og";
import { getPost } from "@/lib/blog";

const size = { width: 1200, height: 630 };

/**
 * Portada para compartir (WhatsApp, redes, Google) generada con el título del artículo.
 * Se usa solo en los artículos que no tienen foto propia en `image`.
 */
export async function GET(_req: Request, { params }: RouteContext<"/blog/[slug]/portada">) {
  const post = getPost((await params).slug);
  if (!post) return new Response("No encontrado", { status: 404 });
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
          {`ALTI TECNOLOGÍA · BLOG${post.category ? ` · ${post.category.toUpperCase()}` : ""}`}
        </div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>{post.title}</div>
        <div style={{ display: "flex", fontSize: 26, color: "#ccc4b9" }}>Ruta 152 km 28.5 · Estación AXION · General Acha</div>
      </div>
    ),
    size,
  );
}
