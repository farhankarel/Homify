"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, dayLabel } from "../day";

/** Controlled day picker (Jakarta calendar days). */
export function DateSwitcher({ day, onChange }: { day: string; onChange: (day: string) => void }) {
  const btn = "inline-flex size-9 items-center justify-center rounded-full bg-canvas hover:bg-sunken";
  return (
    <div className="flex items-center justify-between rounded-lg bg-card p-2 shadow-card">
      <button className={btn} onClick={() => onChange(addDays(day, -1))} aria-label="Previous day"><ChevronLeft className="size-[18px]" aria-hidden /></button>
      <p className="flex items-center gap-1 text-sm font-medium" aria-live="polite">{dayLabel(day)}<ChevronDown className="size-[18px]" aria-hidden /></p>
      <button className={btn} onClick={() => onChange(addDays(day, 1))} aria-label="Next day"><ChevronRight className="size-[18px]" aria-hidden /></button>
    </div>
  );
}
