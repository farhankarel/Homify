import { cn } from "@/lib/utils/cn";

export function ProgressBar({
  value, max = 100, size = "sm", fill = "bg-brand-accent", track = "bg-sunken", label, className,
}: { value: number; max?: number; size?: "sm" | "lg"; fill?: string; track?: string; label: string; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}
      className={cn("w-full overflow-hidden rounded-full", size === "lg" ? "h-2.5" : "h-1.5", track, className)}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-300", fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}
