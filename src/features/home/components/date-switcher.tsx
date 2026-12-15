"use client";

import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { DatePickerSheet } from "@/components/ui/date-picker";
import { addDays, addMonths, dayLabel, monthLabel, weekLabel, type CalendarView } from "../day";

/** Controlled day picker (Jakarta calendar days). Tap the date to open the month calendar. */
export function DateSwitcher({ day, onChange, today, view = "day" }: { day: string; onChange: (day: string) => void; today?: string; view?: CalendarView }) {
  const step = (n: number) => (view === "day" ? addDays(day, n) : view === "week" ? addDays(day, 7 * n) : addMonths(day, n));
  const label = view === "day" ? dayLabel(day) : view === "week" ? weekLabel(day) : monthLabel(day);
  const [open, setOpen] = useState(false);
  const btn = "inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-canvas"; // Figma: plain chevrons, no filled circle
  return (
    <div className="flex items-center justify-between rounded-xl bg-card px-3 py-2 shadow-card">
      <button className={btn} onClick={() => onChange(step(-1))} aria-label="Sebelumnya"><ChevronLeft className="size-[18px]" aria-hidden /></button>
      <button onClick={() => setOpen(true)} aria-label={`${label}. Pilih tanggal`} className="flex items-center gap-1.5 rounded-full px-3 py-1 text-base font-medium text-ink" aria-live="polite">{label}<ChevronDown className="size-[18px]" aria-hidden /></button>
      <button className={btn} onClick={() => onChange(step(1))} aria-label="Berikutnya"><ChevronRight className="size-[18px]" aria-hidden /></button>
      {open && <DatePickerSheet value={day} today={today} onClose={() => setOpen(false)} onPick={(d) => { setOpen(false); onChange(d); }} />}
    </div>
  );
}
