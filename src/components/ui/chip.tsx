import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Selectable pill. Selected = filled brand (Figma filter chip), default = white + soft shadow. */
export function Chip({ selected, check, className, children, ...rest }: { selected?: boolean; check?: boolean; className?: string; children: React.ReactNode } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  return (
    <button type="button" aria-pressed={selected} {...rest}
      className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold transition",
        selected ? (check ? "border border-brand bg-mint/40 text-ink shadow-float" : "bg-brand text-on-accent shadow-float") : "bg-card text-ink-2 shadow-card", className)}>
      {selected && check && <Check className="size-4" aria-hidden />}
      {children}
    </button>
  );
}
