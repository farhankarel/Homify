import { cn } from "@/lib/utils/cn";
import type { Tone } from "./badge";

const bg: Record<Tone, string> = {
  mint: "bg-mint/40 text-on-mint", peach: "bg-peach/60 text-peach-strong", teal: "bg-teal/40 text-on-teal",
  periwinkle: "bg-periwinkle text-ink-2", lavender: "bg-lavender text-on-lavender",
  danger: "bg-error-container text-on-error-container", brand: "bg-brand-accent/10 text-brand",
};

/** Pastel rounded square holding an icon (32/36/40/44px, radius 12). */
export function IconWell({ tone, size = 32, children, className }: { tone: Tone; size?: 32 | 36 | 40 | 44; children: React.ReactNode; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center rounded-md", bg[tone], className)} style={{ width: size, height: size }}>
      {children}
    </span>
  );
}
