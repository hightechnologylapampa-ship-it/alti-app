"use client";

import dynamic from "next/dynamic";
import type { RutaMes } from "@/lib/pasaporte";

const RutasMap = dynamic(() => import("./rutas-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-surface-2" />,
});

export function RutasMapLoader({ rutas }: { rutas: RutaMes[] }) {
  return <RutasMap rutas={rutas} />;
}
