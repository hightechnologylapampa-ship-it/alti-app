import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl font-black text-gradient">404</p>
      <p className="mt-2 text-muted">Esta página se quedó sin señal.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-brand">Volver al inicio</Link>
    </div>
  );
}
