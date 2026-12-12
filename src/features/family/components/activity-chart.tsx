"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { Bar } from "../stats";

/** Figma "Activity Progress": bar = completed share of that period's assigned tasks; number on top = completed. */
export function ActivityChart({ weekly, monthly }: { weekly: Bar[]; monthly: Bar[] }) {
  const [mode, setMode] = useState<"weekly" | "monthly">("weekly");
  const bars = mode === "weekly" ? weekly : monthly;
  const doneTotal = bars.reduce((n, b) => n + b.done, 0);
  const best = Math.max(...bars.map((b) => b.done), 0);
  return (
    <section aria-labelledby="chart-h" className="rounded-lg bg-card p-4 shadow-card">
      <div className="flex items-start justify-between">
        <div><h2 id="chart-h" className="text-[17px] font-bold">Activity Progress</h2><p className="text-[11px] text-ink-2">{doneTotal} {doneTotal === 1 ? "task" : "tasks"} completed {mode === "weekly" ? "this week" : "in 4 weeks"}</p></div>
        <div role="group" aria-label="Period" className="flex rounded-full bg-periwinkle p-1">
          {(["weekly", "monthly"] as const).map((m) => <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={cn("h-7 rounded-full px-3 text-xs font-bold capitalize", mode === m ? "bg-card text-brand shadow-card" : "text-ink-2")}>{m}</button>)}
        </div>
      </div>
      <ul className="mt-4 flex items-end justify-between gap-2">
        {bars.map((b) => {
          const pct = b.total ? Math.max(8, Math.round((b.done / b.total) * 100)) : 4;
          return (
            <li key={b.label} className="flex flex-1 flex-col items-center gap-1.5" aria-label={`${b.label}: ${b.done} of ${b.total} completed`}>
              <span className="text-[11px] font-semibold text-ink-2">{b.done}</span>
              <span className="flex h-24 w-full items-end rounded-md bg-periwinkle/60"><span className={cn("w-full rounded-md", b.done > 0 && b.done === best ? "bg-brand" : "bg-brand/40")} style={{ height: `${pct}%` }} /></span>
              <span className="text-[11px] font-semibold">{b.label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
