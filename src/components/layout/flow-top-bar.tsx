import { BackButton } from "./back-button";
import { ProgressBar } from "@/components/shared/progress-bar";
import { cn } from "@/lib/utils/cn";

/** Back button + optional centered title; with `step` shows "Step N of M" and a progress bar (Figma "Onboarding" bar). */
export function FlowTopBar({ title, green, step, total, done }: { title?: string; green?: boolean; step?: number; total?: number; done?: boolean }) {
  const label = done ? "Done" : step ? `Step ${step} of ${total}` : title;
  return (
    <header className="px-4 pt-3">
      <div className="relative flex h-10 items-center">
        <BackButton />
        {label && (
          <h1 className={cn("absolute inset-x-12 text-center text-[17px] leading-[22px] font-bold tracking-[-0.425px]", green ? "text-brand" : "text-ink")}>{label}</h1>
        )}
      </div>
      {(step || done) && <ProgressBar className="mt-3" fill="bg-brand" value={done ? 1 : step!} max={done ? 1 : total} label="Setup progress" />}
    </header>
  );
}
