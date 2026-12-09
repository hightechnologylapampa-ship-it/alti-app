"use client";

import { useEffect, useRef } from "react";
import type { Poi } from "@/lib/types";
import "leaflet/dist/leaflet.css";

const COLORS: Record<string, string> = {
  combustible: "#a78bfa", comida: "#fb923c", salud: "#f87171", dinero: "#34d399",
  alojamiento: "#60a5fa", auto: "#fbbf24", turismo: "#f472b6",
};

/** Mapa Leaflet + OpenStreetMap (gratis, sin API key). Se carga sólo en /mapa. */
export default function MapView({ store, pois }: { store: { lat: number; lng: number; name: string }; pois: Poi[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { zoomControl: false, attributionControl: true }).setView([store.lat, store.lng], 16);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        className: "dark-tiles",
        attribution: "© OpenStreetMap",
      }).addTo(map);

      const storeIcon = L.divIcon({
        className: "",
        html: `<div style="position:relative;width:44px;height:44px">
          <span style="position:absolute;inset:0;border-radius:9999px;background:rgb(34 211 238 / .3);animation:ping 1.6s infinite"></span>
          <span style="position:absolute;inset:8px;border-radius:12px;background:linear-gradient(135deg,#22d3ee,#3b82f6);display:grid;place-items:center;color:#070b12;font-weight:900;font-size:15px;box-shadow:0 0 20px #22d3ee">A</span>
        </div><style>@keyframes ping{75%,100%{transform:scale(1.8);opacity:0}}</style>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });
      L.marker([store.lat, store.lng], { icon: storeIcon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup(`<b>${store.name}</b><br/>Al lado de la Axion`);

      pois.forEach((p) => {
        const icon = L.divIcon({
          className: "",
          html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${COLORS[p.category] ?? "#8a97ad"};border:3px solid #070b12;box-shadow:0 0 0 1px ${COLORS[p.category] ?? "#8a97ad"}"></span>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        const el = document.createElement("div");
        el.innerHTML = `<b></b><br/><span style="opacity:.75"></span>`;
        (el.querySelector("b") as HTMLElement).textContent = p.name;
        (el.querySelector("span") as HTMLElement).textContent = p.description ?? "";
        L.marker([p.lat, p.lng], { icon }).addTo(map!).bindPopup(el);
      });
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [store, pois]);

  return <div ref={ref} className="h-full w-full" role="application" aria-label="Mapa de la zona" />;
}

