"use client";

import { cn } from "@/lib/utils/cn";
import { monthRange } from "@/features/home/day";

const DOW = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
type Count = { done: number; total: number };

/** Month grid with a done/total count per day. Tapping a day opens it in the day view. */
export function MonthOverview({ day, today, counts, onPick }: { day: string; today: string; counts: Record<string, Count>; onPick: (d: string) => void }) {
  const { from, to } = monthRange(day);
  const lead = (new Date(`${from}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  const n = Number(to.slice(8));
  const cells = [...Array<null>(lead).fill(null), ...Array.from({ length: n }, (_, i) => i + 1)];
  return (
    <div className="rounded-lg bg-card p-3 shadow-card">
      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-ink-2">{DOW.map((d) => <span key={d} className="py-1">{d}</span>)}</div>
      <div role="grid" aria-label="Aktivitas bulan ini" className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <span key={`e${i}`} />;
          const ymd = `${from.slice(0, 8)}${String(d).padStart(2, "0")}`; const c = counts[ymd]; const all = !!c && c.total > 0 && c.done === c.total;
          return (
            <button key={ymd} role="gridcell" aria-label={`${d}: ${c ? `${c.done} dari ${c.total} selesai` : "tidak ada aktivitas"}`} onClick={() => onPick(ymd)}
              className={cn("flex h-14 flex-col items-center justify-center gap-0.5 rounded-md text-[13px] font-semibold tabular-nums", ymd === today ? "bg-mint/50 text-on-mint" : "hover:bg-sunken")}>
              {d}
              {c && c.total > 0 ? <span className={cn("rounded-full px-1.5 text-[10px] leading-4 font-bold", all ? "bg-brand text-white" : "bg-tint text-ink-2")}>{c.done}/{c.total}</span> : <span className="h-4" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
