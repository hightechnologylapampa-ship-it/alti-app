"use client";

import dynamic from "next/dynamic";
import type { Aliado, Poi } from "@/lib/types";

const MapView = dynamic(() => import("./map-view"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-surface-2" />,
});

export function MapLoader(props: { store: { lat: number; lng: number; name: string }; pois: Poi[]; aliados?: Aliado[] }) {
  return <MapView {...props} />;
}
