"use client";

import { useState, type ReactNode } from "react";

const TABS = [
  { id: "semana", label: "Esta semana" },
  { id: "total", label: "Total" },
] as const;

/** Tabs sin navegación: las dos listas ya vienen del servidor, el cambio es instantáneo. */
export function RankingTabs({ semana, total }: { semana: ReactNode; total: ReactNode }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("semana");
  return (
    <div>
      <div role="tablist" aria-label="Período del ranking" className="mb-3 grid grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`rounded-xl py-2 text-sm font-bold transition ${
              tab === t.id ? "bg-mango text-black" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="panel-semana" aria-labelledby="tab-semana" hidden={tab !== "semana"}>{semana}</div>
      <div role="tabpanel" id="panel-total" aria-labelledby="tab-total" hidden={tab !== "total"}>{total}</div>
    </div>
  );
}
