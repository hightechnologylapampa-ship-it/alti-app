/**
 * Isotipo "doble ruta" (versión provisoria en SVG).
 * Para usar el archivo oficial del Brandbook: reemplazá el contenido de este
 * componente por el SVG oficial, y también public/brand/isotipo.svg.
 */
export function Isotipo({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Alti Tecnología">
      <rect width="48" height="48" rx="12" fill="#262422" />
      <path d="M13 38c0-11 9-15 9-28" stroke="#FDFDFD" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M25 38c0-11 9-15 9-28" stroke="#FF8F15" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function BrandLockup({ subtitle = true }: { subtitle?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Isotipo />
      <div className="leading-tight">
        <p className="text-[17px] font-bold tracking-tight">
          Alti <span className="font-medium text-muted">Tecnología</span>
        </p>
        {subtitle && <p className="text-xs font-medium text-brand">Tecnología para seguir</p>}
      </div>
    </div>
  );
}
