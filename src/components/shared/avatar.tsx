import { cn } from "@/lib/utils/cn";

const TONES = ["bg-tint", "bg-peach", "bg-mint/50", "bg-periwinkle"] as const;
/** Stable soft background per person (Figma task cards show differently tinted initials). */
export const avatarTone = (initials: string) => TONES[(initials.charCodeAt(0) || 0) % TONES.length];

/** Initials avatar. `sm` = 24px (task cards), `md` = 40px. */
export function Avatar({ initials, size = "sm", tinted, className }: { initials: string; size?: "sm" | "md"; tinted?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold",
        size === "sm" ? cn("size-6 text-xs text-ink-2 ring-1 ring-white", tinted ? avatarTone(initials) : "bg-tint") : "size-10 bg-brand-accent/15 text-[13px] text-brand",
        className,
      )}
    >
      {initials}
    </span>
  );
}
