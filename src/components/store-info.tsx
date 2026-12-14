import { AtSign, Car, MessageCircle, Navigation } from "lucide-react";
import { links, STORE } from "@/lib/config";
import { Card } from "./ui";
import { EmergencyButton } from "./emergency-button";

/** Dirección, cómo llegar, contacto y horarios del local. */
export function StoreInfo() {
  return (
        <Card className="space-y-3">
          <p className="text-sm text-muted">{STORE.address}</p>
          <div className="grid grid-cols-2 gap-2">
            <a href={links.googleMaps} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-bold">
              <Navigation className="size-4 text-brand" /> Google Maps
            </a>
            <a href={links.waze} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 text-sm font-bold">
              <Car className="size-4 text-brand" /> Waze
            </a>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <a href={links.whatsapp} target="_blank" rel="noopener" className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2.5">
              <MessageCircle className="size-4 text-brand" /> {STORE.whatsappDisplay}
            </a>
            <a href={links.instagram} target="_blank" rel="noopener" className="flex items-center gap-2 truncate rounded-xl bg-surface-2 px-3 py-2.5">
              <AtSign className="size-4 shrink-0 text-brand" /> {STORE.instagram}
            </a>
          </div>
          <ul className="divide-y divide-line text-sm">
            {STORE.hours.map((h) => (
              <li key={h.days} className="flex justify-between py-2">
                <span className="text-muted">{h.days}</span>
                <span className="font-medium">{h.time}</span>
              </li>
            ))}
          </ul>
          <EmergencyButton always="compact" />
        </Card>
  );
}
