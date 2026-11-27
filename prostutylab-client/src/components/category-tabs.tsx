"use client";
import { useState } from "react";
import { cn } from "@/lib/cn";

/** Tab strip that toggles server-rendered panels (the batch cards are rendered on the server). */
export function CategoryTabs({
  tabs, panels, allLabel,
}: { tabs: { id: string; label: string }[]; panels: Record<string, React.ReactNode>; allLabel: string }) {
  const [active, setActive] = useState("all");
  const all = [{ id: "all", label: allLabel }, ...tabs];
  return (
    <div>
      <div role="tablist" aria-label="ক্যাটাগরি" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {all.map((t) => (
          <button key={t.id} role="tab" type="button" id={`tab-${t.id}`} aria-selected={active === t.id} aria-controls={`panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={cn(
              "min-h-10 shrink-0 rounded-full border px-4 py-1.5 font-semibold transition-colors",
              active === t.id ? "border-brand-700 bg-brand-700 text-white" : "border-ink-300 bg-white text-ink-900 hover:border-brand-200 hover:bg-brand-50",
            )}>
            {t.label}
          </button>
        ))}
      </div>
      {all.map((t) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={active !== t.id}>
          {panels[t.id]}
        </div>
      ))}
    </div>
  );
}
