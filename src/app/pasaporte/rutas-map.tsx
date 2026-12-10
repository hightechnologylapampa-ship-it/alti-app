"use client";

import { useEffect, useRef } from "react";
import { ACHA, CIUDAD, type RutaMes } from "@/lib/pasaporte";
import "leaflet/dist/leaflet.css";

/**
 * Mapa de rutas del mes: cada viajero deja su "pin" en su ciudad de origen y de destino,
 * y la línea pasa por Alti Acha. El grosor indica cuántos viajaron por esa ruta.
 */
export default function RutasMap({ rutas }: { rutas: RutaMes[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("leaflet").Map | undefined;
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { zoomControl: false, attributionControl: true, scrollWheelZoom: false });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 12,
        className: "dark-tiles",
        attribution: "© OpenStreetMap",
      }).addTo(map);

      const max = Math.max(1, ...rutas.map((r) => r.viajes));
      const pins = new Map<string, { sale: number; llega: number }>();
      const bounds = L.latLngBounds([[ACHA.lat, ACHA.lng]]);

      rutas.forEach((r) => {
        const o = CIUDAD[r.origen], d = CIUDAD[r.destino];
        if (!o || !d) return;
        L.polyline([[o.lat, o.lng], [ACHA.lat, ACHA.lng], [d.lat, d.lng]], {
          color: "#ff8f15",
          weight: 1.5 + 4 * (r.viajes / max),
          opacity: 0.35 + 0.5 * (r.viajes / max),
          lineJoin: "round",
        }).addTo(map!);
        const po = pins.get(o.id) ?? { sale: 0, llega: 0 };
        po.sale += r.viajes;
        pins.set(o.id, po);
        const pd = pins.get(d.id) ?? { sale: 0, llega: 0 };
        pd.llega += r.viajes;
        pins.set(d.id, pd);
        bounds.extend([o.lat, o.lng]).extend([d.lat, d.lng]);
      });

      pins.forEach((p, id) => {
        const c = CIUDAD[id];
        if (!c || id === ACHA.id) return;
        const el = document.createElement("div");
        el.innerHTML = `<b></b><br/><span style="font-size:11px;opacity:.8"></span>`;
        (el.querySelector("b") as HTMLElement).textContent = c.nombre;
        (el.querySelector("span") as HTMLElement).textContent = [
          p.sale ? `${p.sale} ${p.sale === 1 ? "salió" : "salieron"} de acá` : "",
          p.llega ? `${p.llega} ${p.llega === 1 ? "va" : "van"} para acá` : "",
        ].filter(Boolean).join(" · ");
        L.circleMarker([c.lat, c.lng], { radius: 5, color: "#000", weight: 2, fillColor: "#fdfdfd", fillOpacity: 1 })
          .addTo(map!)
          .bindPopup(el);
      });

      const acha = L.divIcon({
        className: "",
        html: `<div style="position:relative;width:28px;height:28px">
          <span style="position:absolute;inset:0;border-radius:9999px;background:rgb(255 143 21 / .35);animation:ping 1.6s infinite"></span>
          <span style="position:absolute;inset:6px;border-radius:9999px;background:#ff8f15;border:3px solid #000"></span>
        </div><style>@keyframes ping{75%,100%{transform:scale(1.9);opacity:0}}</style>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker([ACHA.lat, ACHA.lng], { icon: acha, zIndexOffset: 1000 }).addTo(map).bindPopup("<b>Alti · General Acha</b><br/>Todos pasan por acá");

      if (rutas.length) map.fitBounds(bounds, { padding: [24, 24], maxZoom: 7 });
      else map.setView([ACHA.lat, ACHA.lng], 5);
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [rutas]);

  return <div ref={ref} className="h-full w-full bg-black" role="application" aria-label="Mapa de las rutas de los viajeros de este mes" />;
}
