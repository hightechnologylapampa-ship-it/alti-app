import type { Metadata } from "next";
import { STORE } from "@/lib/config";
import { BrandsStrip } from "@/components/brands-strip";
import { StoreInfo } from "@/components/store-info";
import { Isotipo } from "@/components/logo";
import { SectionTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "Conocenos",
  description: "Tienda de tecnología y accesorios en Ruta 152, General Acha, La Pampa.",
};

/** Fotos optimizadas (webp 600 / 1080 px) en public/conocenos. */
const PHOTOS = [
  { src: "interior-isotipo", alt: "Interior del local con la pared del isotipo y el lema Tecnología para seguir" },
  { src: "jbl-gondola", alt: "Auriculares JBL en la góndola" },
  { src: "jbl-boombox", alt: "Parlante JBL Boombox" },
  { src: "soul-accesorios", alt: "Accesorios Soul y soportes para celular" },
  { src: "jbl-go", alt: "Parlante JBL Go sobre el mostrador" },
  { src: "probattery", alt: "Linternas y faroles Probattery" },
] as const;

function Photo({ src, alt, className = "", eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/conocenos/${src}-600.webp`}
      srcSet={`/conocenos/${src}-600.webp 600w, /conocenos/${src}-1080.webp 1080w`}
      sizes="(max-width: 448px) 50vw, 224px"
      alt={alt}
      width={600}
      height={900}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`w-full object-cover ${className}`}
    />
  );
}

export default function ConocenosPage() {
  return (
    <>
      {/* Portada: fachada de noche */}
      <section className="relative -mx-4 -mt-4 h-[62vh] max-h-[520px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/conocenos/fachada-1080.webp"
          alt="Fachada iluminada de Alti Tecnología de noche"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[50%_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <Isotipo className="h-8 w-auto" />
          <h1 className="mt-3 text-3xl leading-tight font-bold">
            Tecnología
            <br />
            <span className="text-mango">para seguir.</span>
          </h1>
        </div>
      </section>

      <section className="mt-6 space-y-3 text-[15px] leading-relaxed">
        <p>
          <b>{STORE.name}</b> es una tienda de tecnología y accesorios en <b>General Acha, La Pampa</b>, sobre la Ruta
          N°152, en la Estación Axion.
        </p>
        <p className="text-cloud">
          Trabajamos con las mejores marcas, como JBL, Apple, Samsung, Motorola, Maxell, Soul, Waterdog e IEY. Te
          ayudamos a elegir lo que necesitás, seas de la zona o estés de paso, para que sigas viaje conectado.
        </p>
      </section>

      <SectionTitle title="El local" />
      <div className="grid grid-cols-2 gap-2">
        {PHOTOS.map((p, i) => (
          <Photo key={p.src} src={p.src} alt={p.alt} eager={i < 2} className="aspect-[3/4] rounded-2xl" />
        ))}
      </div>

      <SectionTitle title="Marcas que comercializamos" />
      <BrandsStrip />

      <SectionTitle title="Visitanos" />
      <StoreInfo />
    </>
  );
}
