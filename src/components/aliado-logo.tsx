/** Logo del comercio aliado, o su inicial sobre Mango si no cargó logo. */
export function AliadoLogo({ nombre, url, className = "size-14" }: { nombre: string; url: string | null; className?: string }) {
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={`Logo de ${nombre}`} loading="lazy" className={`${className} shrink-0 rounded-2xl bg-offwhite object-contain p-1`} />;
  }
  return (
    <span className={`${className} grid shrink-0 place-items-center rounded-2xl bg-mango text-xl font-bold text-black`}>
      {nombre.trim()[0]?.toUpperCase() ?? "?"}
    </span>
  );
}
