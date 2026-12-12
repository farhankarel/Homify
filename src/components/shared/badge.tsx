import { cn } from "@/lib/utils/cn";

export type Tone = "mint" | "peach" | "teal" | "periwinkle" | "lavender" | "danger" | "brand";

const tones: Record<Tone, string> = {
  mint: "bg-mint/60 text-on-mint",
  peach: "bg-peach text-on-peach",
  teal: "bg-teal/60 text-on-teal",
  periwinkle: "bg-periwinkle text-ink-2",
  lavender: "bg-lavender text-on-lavender",
  danger: "bg-error-container text-on-error-container",
  brand: "bg-brand-accent/15 text-brand",
};

/** Status / frequency / role pill (Figma `badge`: 10/700, px 8–10, py 2). */
export function Badge({ tone, className, children }: { tone: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] leading-3 font-bold", tones[tone], className)}>
      {children}
    </span>
  );
}

/** "+30 XP" chip. */
export function XpChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-5 items-center rounded-full bg-peach px-2 text-[11px] font-bold tracking-[0.44px] text-on-peach">
      {children}
    </span>
  );
}
