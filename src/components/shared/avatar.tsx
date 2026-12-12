import { cn } from "@/lib/utils/cn";

/** Initials avatar. `sm` = 20px (task cards), `md` = 40px. */
export function Avatar({ initials, size = "sm", className }: { initials: string; size?: "sm" | "md"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold",
        size === "sm" ? "size-5 bg-tint text-[10px] text-ink-2 ring-1 ring-white" : "size-10 bg-brand-accent/15 text-[13px] text-brand",
        className,
      )}
    >
      {initials}
    </span>
  );
}
