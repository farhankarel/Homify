"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const MONTHS_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DOW = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const pad = (n: number) => String(n).padStart(2, "0");
const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; };
export const toYMD = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const firstDow = (y: number, m: number) => (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday = 0

const longFmt = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
/** "Selasa, 8 Oktober 2024" */
export const formatDateId = (s: string) => longFmt.format(new Date(`${s}T00:00:00Z`));

/**
 * One-month calendar grid (Monday first) with month/year jump: tap the title to pick a month or change the year.
 * Dates are plain YYYY-MM-DD strings (no time zone math). `today` is optional (client components can't read the clock while rendering).
 */
export function MonthGrid({ value, onChange, min, max, today, fallbackView }: { value: string; onChange: (d: string) => void; min?: string; max?: string; today?: string; fallbackView?: string }) {
  const start = parse(value || today || fallbackView || "2025-01-01");
  const [view, setView] = useState({ y: start.y, m: start.m });
  const [picking, setPicking] = useState(false);

  const out = (d: string) => (!!min && d < min) || (!!max && d > max);
  const monthOut = (y: number, m: number) => (!!min && toYMD(y, m, daysIn(y, m)) < min) || (!!max && toYMD(y, m, 1) > max);
  const step = (n: number) => setView((v) => { const t = v.y * 12 + (v.m - 1) + n; return { y: Math.floor(t / 12), m: (t % 12) + 1 }; });
  const prevOff = monthOut(...(() => { const t = view.y * 12 + view.m - 2; return [Math.floor(t / 12), (t % 12) + 1] as const; })());
  const nextOff = monthOut(...(() => { const t = view.y * 12 + view.m; return [Math.floor(t / 12), (t % 12) + 1] as const; })());
  const nav = "inline-flex size-9 items-center justify-center rounded-full bg-sunken disabled:opacity-40";

  const cells = [...Array<null>(firstDow(view.y, view.m)).fill(null), ...Array.from({ length: daysIn(view.y, view.m) }, (_, i) => i + 1)];

  return (
    <div>
      <div className="flex items-center justify-between">
        {picking ? (
          <div className="flex items-center gap-2">
            <button aria-label="Tahun sebelumnya" onClick={() => setView((v) => ({ ...v, y: v.y - 1 }))} className={nav}><ChevronLeft className="size-4" aria-hidden /></button>
            <p className="min-w-14 text-center text-[15px] font-bold tabular-nums" aria-live="polite">{view.y}</p>
            <button aria-label="Tahun berikutnya" onClick={() => setView((v) => ({ ...v, y: v.y + 1 }))} className={nav}><ChevronRight className="size-4" aria-hidden /></button>
          </div>
        ) : (
          <button aria-expanded={false} aria-label={`${MONTHS_ID[view.m - 1]} ${view.y}. Pilih bulan atau tahun`} onClick={() => setPicking(true)} className="rounded-full px-2 py-1 text-[15px] font-bold hover:bg-sunken">{MONTHS_ID[view.m - 1]} {view.y} <span aria-hidden className="text-ink-2">▾</span></button>
        )}
        {!picking && (
          <div className="flex gap-2">
            <button aria-label="Bulan sebelumnya" disabled={prevOff} onClick={() => step(-1)} className={nav}><ChevronLeft className="size-4" aria-hidden /></button>
            <button aria-label="Bulan berikutnya" disabled={nextOff} onClick={() => step(1)} className={nav}><ChevronRight className="size-4" aria-hidden /></button>
          </div>
        )}
      </div>

      {picking ? (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {MONTHS_ID.map((name, i) => (
            <button key={name} disabled={monthOut(view.y, i + 1)} onClick={() => { setView((v) => ({ ...v, m: i + 1 })); setPicking(false); }}
              className={cn("h-11 rounded-full text-[13px] font-semibold disabled:opacity-40", view.m === i + 1 ? "bg-brand text-white" : "bg-sunken text-ink-2")}>{name}</button>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-semibold text-ink-2">{DOW.map((d) => <span key={d} className="py-1">{d}</span>)}</div>
          <div role="grid" aria-label={`${MONTHS_ID[view.m - 1]} ${view.y}`} className="grid grid-cols-7 gap-y-1">
            {cells.map((d, i) => {
              if (d === null) return <span key={`e${i}`} />;
              const ymd = toYMD(view.y, view.m, d); const on = ymd === value; const isToday = ymd === today;
              return (
                <button key={ymd} role="gridcell" aria-selected={on} aria-label={formatDateId(ymd)} disabled={out(ymd)} onClick={() => onChange(ymd)}
                  className={cn("mx-auto flex size-10 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums disabled:opacity-30", on ? "bg-brand text-white shadow-float" : isToday ? "bg-mint/50 text-on-mint" : "hover:bg-sunken")}>{d}</button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
