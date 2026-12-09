/**
 * Isologotipo oficial de Alti (Brandbook 2026, lorenzobrands).
 * Trazos vectoriales extraídos del brandbook: isotipo "doble línea de ruta" en Mango
 * y logotipo "Altì". También disponibles como archivos en public/brand/.
 */
const ISO = [
    "M 136.22 47.23 L 189.85 47.23 L 162.93 1.26 L 162.2 0 L 108.83 0 L 108.7 0.21 L 81.18 47.23 L 53.52 94.45 L 27.23 139.34 L -0 185.84 L 54.86 185.84 L 82.09 139.34 L 108.39 94.45 L 136.04 47.23 Z M 136.22 47.23",
    "M 217.5 94.45 L 162.62 94.45 L 136.36 139.34 L 109.12 185.84 L 162.72 185.84 L 189.96 139.34 L 243.77 139.34 Z M 217.5 94.45",
];
const WORD = [
    "M 366.85 120.36 L 388.08 56.32 L 392.71 56.32 L 413.64 120.36 Z M 419.43 32.55 L 361.23 32.55 L 305.92 185.9 L 345.1 185.9 L 357.19 149.46 L 423.17 149.46 L 435.08 185.9 L 474.26 185.9 Z M 419.43 32.55",
    "M 492.14 185.88 L 526.2 185.88 L 526.2 29.33 L 492.14 29.33 Z M 492.14 185.88",
    "M 613.03 29.44 L 578.97 29.44 L 578.97 65.41 L 549.54 65.41 L 549.54 95.27 L 578.97 95.27 L 578.97 161.15 C 578.97 175.48 589.57 185.88 604.18 185.88 L 638.26 185.88 L 638.26 156.03 L 617.25 156.03 C 615.06 156.03 613.03 155.46 613.03 151.34 L 613.03 95.27 L 644.8 95.27 L 644.8 65.41 L 613.03 65.41 Z M 613.03 29.44",
    "M 669.48 185.88 L 703.55 185.88 L 703.55 65.41 L 669.48 65.41 Z M 669.48 185.88",
    "M 669.52 49.7 L 703.57 49.7 L 703.57 49.67 L 685.85 18.77 L 669.52 18.77 Z M 669.52 49.7",
];

export function Isotipo({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 243.77 185.84" className={className} role="img" aria-label="Alti">
      <g fill="#FF8F15">{ISO.map((d) => <path key={d} d={d} />)}</g>
    </svg>
  );
}

/** Isologotipo completo. El logotipo toma el color del texto (currentColor). */
export function Logo({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 703.57 185.84" className={className} role="img" aria-label="Alti Tecnología">
      <g fill="#FF8F15">{ISO.map((d) => <path key={d} d={d} />)}</g>
      <g fill="currentColor">{WORD.map((d) => <path key={d} d={d} />)}</g>
    </svg>
  );
}

export function BrandLockup({ subtitle = true }: { subtitle?: boolean }) {
  return (
    <div className="leading-tight">
      <Logo className="h-7 w-auto text-offwhite" />
      {subtitle && <p className="mt-1 text-xs font-medium text-cloud">Tecnología para seguir</p>}
    </div>
  );
}
