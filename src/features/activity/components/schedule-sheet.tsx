"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { REPEAT_OPTIONS, keyFromRule, repeatLabel, ruleFor, type RepeatKey } from "../recurrence";

const DAYS = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export function formatWhen(d: Date) {
  const h = d.getHours() % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}, ${String(h).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() >= 12 ? "PM" : "AM"}`;
}
export { repeatLabel };

const sel = "appearance-none bg-transparent text-xl font-bold tabular-nums outline-none focus-visible:underline";

/** Figma "Schedule & Repeat" sheet: week strip, time with AM/PM, repeat chips. */
export function ScheduleSheet({ start, rule, onApply, onClose }: { start: Date; rule: string | null; onApply: (start: Date, rule: string | null) => void; onClose: () => void }) {
  const [date, setDate] = useState(() => new Date(start.getFullYear(), start.getMonth(), start.getDate()));
  const [hour12, setHour12] = useState(start.getHours() % 12 || 12);
  const [minute, setMinute] = useState(start.getMinutes());
  const [pm, setPm] = useState(start.getHours() >= 12);
  const initialKey = keyFromRule(rule);
  const [repeat, setRepeat] = useState<RepeatKey | "keep">(initialKey ?? "keep"); // "keep" = a custom rule (e.g. 3x a week) left untouched

  const sunday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay());
  const week = Array.from({ length: 7 }, (_, i) => new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + i));
  const shift = (days: number) => setDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));

  function apply() {
    const h24 = (hour12 % 12) + (pm ? 12 : 0);
    const when = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h24, minute);
    onApply(when, repeat === "keep" ? rule : ruleFor(repeat, when));
  }

  return (
    <BottomSheet title="Jadwal & Pengulangan" onClose={onClose}>
      <SheetBody>
        <div className="mt-1 flex items-center justify-between">
          <p className="text-[15px] font-bold" aria-live="polite">{MONTHS[date.getMonth()]} {date.getFullYear()}</p>
          <div className="flex gap-2">
            <button aria-label="Minggu sebelumnya" onClick={() => shift(-7)} className="inline-flex size-8 items-center justify-center rounded-full bg-sunken"><ChevronLeft className="size-4" aria-hidden /></button>
            <button aria-label="Minggu berikutnya" onClick={() => shift(7)} className="inline-flex size-8 items-center justify-center rounded-full bg-sunken"><ChevronRight className="size-4" aria-hidden /></button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {week.map((d) => {
            const on = d.getTime() === date.getTime();
            return (
              <button key={d.getTime()} aria-pressed={on} onClick={() => setDate(d)} className={cn("flex h-14 flex-col items-center justify-center rounded-md text-[10px] font-semibold", on ? "bg-brand text-white shadow-float" : "bg-sunken text-ink-2")}>
                <span className="tracking-wide">{DAYS[d.getDay()]}</span><span className="text-[15px] font-bold">{d.getDate()}</span>
              </button>
            );
          })}
        </div>

        <h3 className="mt-5 text-[15px] font-bold">Waktu</h3>
        <div className="mt-2 flex items-center gap-3 rounded-lg bg-sunken p-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-mint/60 text-brand"><Clock className="size-5" aria-hidden /></span>
          <div className="flex flex-1 items-center gap-1">
            <select aria-label="Jam" value={hour12} onChange={(e) => setHour12(Number(e.target.value))} className={sel}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => <option key={h} value={h}>{String(h).padStart(2, "0")}</option>)}
            </select>
            <span className="text-xl font-bold">:</span>
            <select aria-label="Menit" value={minute} onChange={(e) => setMinute(Number(e.target.value))} className={sel}>
              {Array.from({ length: 60 }, (_, i) => i).map((m) => <option key={m} value={m}>{String(m).padStart(2, "0")}</option>)}
            </select>
          </div>
          <div role="group" aria-label="AM atau PM" className="flex rounded-full bg-white p-1">
            {[false, true].map((isPm) => (
              <button key={String(isPm)} aria-pressed={pm === isPm} onClick={() => setPm(isPm)} className={cn("h-8 rounded-full px-3 text-xs font-bold", pm === isPm ? "bg-brand text-white" : "text-ink-2")}>{isPm ? "PM" : "AM"}</button>
            ))}
          </div>
        </div>

        <h3 className="mt-5 text-[15px] font-bold">Ulangi</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {repeat === "keep" && <span className="inline-flex h-9 items-center rounded-full bg-brand px-4 text-[13px] font-bold text-white">{repeatLabel(rule)}</span>}
          {REPEAT_OPTIONS.map((o) => (
            <button key={o.key} aria-pressed={repeat === o.key} onClick={() => setRepeat(o.key)} className={cn("inline-flex h-9 items-center rounded-full px-4 text-[13px] font-semibold", repeat === o.key ? "bg-brand text-white" : "bg-sunken text-ink-2")}>{o.label}</button>
          ))}
        </div>
      </SheetBody>
      <SheetFooter><Button size="lg" full onClick={apply}>Terapkan Jadwal</Button></SheetFooter>
    </BottomSheet>
  );
}
