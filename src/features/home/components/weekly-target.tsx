import { Star } from "lucide-react";
import { ProgressBar } from "@/components/shared/progress-bar";
import type { WeeklyTargetData } from "../types";

export function WeeklyTarget({ target }: { target: WeeklyTargetData }) {
  const doneLabel = target.total === 0 ? "-/- Done" : `${target.done}/${target.total} Done`;
  return (
    <section aria-label="Weekly target" className="rounded-lg bg-lavender p-4 shadow-soft">
      <p className="text-[11px] font-semibold tracking-[0.55px] text-ink-2 uppercase">Target mingguan</p>
      <div className="mt-1 mb-3 flex items-center justify-between">
        <p className="flex items-center gap-1 text-xl font-bold tracking-[-0.5px]">{target.stars} / {target.goal} <Star className="size-5 fill-peach-strong text-peach-strong" aria-label="stars" /></p>
        <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[11px] font-bold text-on-lavender">{doneLabel}</span>
      </div>
      <ProgressBar size="lg" value={target.stars} max={target.goal} fill="bg-progress-orange" track="bg-white" label="Weekly star target" />
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {target.members.map((m) => (
          <li key={m.name} className="flex items-center justify-between rounded-md bg-white px-2.5 py-2 shadow-card">
            <span className="text-xs font-semibold text-brand-accent">{m.name}</span>
            <span className="flex items-center gap-0.5 text-[11px] font-semibold">{m.stars}<Star className="size-3 fill-peach-strong text-peach-strong" aria-hidden /></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
