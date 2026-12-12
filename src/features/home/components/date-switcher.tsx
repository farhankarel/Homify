"use client";

import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** UI-only for now: changes the label, does not yet filter activities. */
export function DateSwitcher({ initialISO }: { initialISO: string }) {
  const [date, setDate] = useState(() => new Date(initialISO));
  const shift = (d: number) => setDate((p) => new Date(p.getFullYear(), p.getMonth(), p.getDate() + d));
  const btn = "inline-flex size-9 items-center justify-center rounded-full bg-canvas hover:bg-sunken";
  return (
    <div className="flex items-center justify-between rounded-lg bg-card p-2 shadow-card">
      <button className={btn} onClick={() => shift(-1)} aria-label="Previous day"><ChevronLeft className="size-[18px]" aria-hidden /></button>
      <p className="flex items-center gap-1 text-sm font-medium">{fmt.format(date)}<ChevronDown className="size-[18px]" aria-hidden /></p>
      <button className={btn} onClick={() => shift(1)} aria-label="Next day"><ChevronRight className="size-[18px]" aria-hidden /></button>
    </div>
  );
}
