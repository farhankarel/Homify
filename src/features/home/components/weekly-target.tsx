import { Star } from "lucide-react";
import { ProgressBar } from "@/components/shared/progress-bar";
import type { WeeklyTargetData } from "../types";

/** Figma: "0 / 200 ★" on the left, "-/- Done" on the right, a progress bar underneath (per-member stars live on the Family screen). */
export function WeeklyTarget({ target }: { target: WeeklyTargetData }) {
  const doneLabel = target.total === 0 ? "-/- Done" : `${target.done}/${target.total} Done`;
  return (
    <section aria-label="Target bintang mingguan" className="rounded-lg bg-lavender px-4 py-3.5 shadow-soft">
      <div className="mb-2.5 flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-xl font-bold tracking-[-0.5px]">{target.stars} / {target.goal} <Star className="size-5 fill-progress-orange text-progress-orange" aria-label="stars" /></p>
        <span className="text-xs font-semibold text-magenta">{doneLabel}</span>
      </div>
      <ProgressBar size="lg" value={target.stars} max={target.goal} fill="bg-progress-orange" track="bg-white" label="Weekly star target" />
    </section>
  );
}
