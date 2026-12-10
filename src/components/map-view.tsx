"use client";

import { useEffect, useRef } from "react";
import type { Aliado, Poi } from "@/lib/types";
import "leaflet/dist/leaflet.css";

const COLORS: Record<string, string> = {
  combustible: "#fdfdfd", comida: "#fb923c", salud: "#f87171", dinero: "#34d399",
  alojamiento: "#60a5fa", auto: "#fbbf24", turismo: "#f472b6",
};

/** Mapa Leaflet + OpenStreetMap (gratis, sin API key). Se carga sólo en /mapa. */
export default function MapView({ store, pois, aliados = [] }: { store: { lat: number; lng: number; name: string }; pois: Poi[]; aliados?: Aliado[] }) {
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
          <span style="position:absolute;inset:0;border-radius:9999px;background:rgb(255 143 21 / .3);animation:ping 1.6s infinite"></span>
          <span style="position:absolute;inset:6px;border-radius:10px;background:#000;display:grid;place-items:center;box-shadow:0 0 18px #ff8f15">
            <svg viewBox="0 0 243.77 185.84" width="22" height="17"><g fill="#FF8F15"><path d="M 136.22 47.23 L 189.85 47.23 L 162.93 1.26 L 162.2 0 L 108.83 0 L 108.7 0.21 L 81.18 47.23 L 53.52 94.45 L 27.23 139.34 L -0 185.84 L 54.86 185.84 L 82.09 139.34 L 108.39 94.45 L 136.04 47.23 Z M 136.22 47.23"/><path d="M 217.5 94.45 L 162.62 94.45 L 136.36 139.34 L 109.12 185.84 L 162.72 185.84 L 189.96 139.34 L 243.77 139.34 Z M 217.5 94.45"/></g></svg>
          </span>
        </div><style>@keyframes ping{75%,100%{transform:scale(1.8);opacity:0}}</style>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
      });
      L.marker([store.lat, store.lng], { icon: storeIcon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup(`<b>${store.name}</b><br/>Ruta 152 KM 28.5 · Estación Axion`);

      pois.forEach((p) => {
        const icon = L.divIcon({
          className: "",
          html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${COLORS[p.category] ?? "#8a97ad"};border:3px solid #000;box-shadow:0 0 0 1px ${COLORS[p.category] ?? "#8a97ad"}"></span>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        const el = document.createElement("div");
        el.innerHTML = `<b></b><br/><span style="opacity:.75"></span>`;
        (el.querySelector("b") as HTMLElement).textContent = p.name;
        (el.querySelector("span") as HTMLElement).textContent = p.description ?? "";
        L.marker([p.lat, p.lng], { icon }).addTo(map!).bindPopup(el);
      });

      // Spots destacados de comercios aliados: pin tipo gota con logo, aro y brillo Mango,
      // estrella de "destacado" y pulso suave (misma familia visual que el pin de Alti).
      const star = `<svg viewBox="0 0 24 24" width="11" height="11" fill="#000"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>`;
      aliados.forEach((a) => {
        if (a.lat === null || a.lng === null) return;
        const inner = a.logo_url
          ? `<img src="${encodeURI(a.logo_url)}" alt="" style="width:100%;height:100%;object-fit:contain;border-radius:9999px;background:#fdfdfd"/>`
          : `<span data-initial style="display:grid;place-items:center;width:100%;height:100%;border-radius:9999px;background:#ff8f15;color:#000;font-weight:800;font-size:16px"></span>`;
        const icon = L.divIcon({
          className: "",
          html: `<div style="position:relative;width:48px;height:58px">
            <span style="position:absolute;left:4px;top:4px;width:40px;height:40px;border-radius:9999px;background:rgb(255 143 21 / .28);animation:ping 2.2s infinite"></span>
            <span style="position:absolute;left:18px;top:38px;width:12px;height:12px;background:#ff8f15;transform:rotate(45deg);border-radius:2px"></span>
            <div style="position:absolute;left:4px;top:4px;width:40px;height:40px;padding:3px;border-radius:9999px;background:#000;box-shadow:0 0 0 3px #ff8f15,0 0 16px #ff8f15;box-sizing:border-box">${inner}</div>
            <span style="position:absolute;right:0;top:0;width:18px;height:18px;border-radius:9999px;background:#ff8f15;border:2px solid #000;display:grid;place-items:center;box-sizing:border-box">${star}</span>
          </div><style>@keyframes ping{75%,100%{transform:scale(1.8);opacity:0}}</style>`,
          iconSize: [48, 58],
          iconAnchor: [24, 52],
          popupAnchor: [0, -48],
        });
        const marker = L.marker([a.lat, a.lng], { icon, zIndexOffset: 500 }).addTo(map!);
        const initial = marker.getElement()?.querySelector("[data-initial]");
        if (initial) initial.textContent = a.nombre.trim()[0]?.toUpperCase() ?? "";
        const el = document.createElement("div");
        el.innerHTML = `<b></b><br/><span style="color:#ff8f15;font-size:11px">Aliado verificado</span><br/><a style="color:#ff8f15">Ver perfil →</a>`;
        (el.querySelector("b") as HTMLElement).textContent = a.nombre;
        (el.querySelector("a") as HTMLAnchorElement).href = `/aliados#aliado-${a.id}`;
        marker.bindPopup(el);
      });
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [store, pois, aliados]);

  return <div ref={ref} className="h-full w-full" role="application" aria-label="Mapa de la zona" />;
}

