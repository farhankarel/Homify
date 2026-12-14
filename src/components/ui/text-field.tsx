import { useId } from "react";
import { cn } from "@/lib/utils/cn";

type Props = { label?: string; icon?: React.ReactNode; trailing?: React.ReactNode; error?: string; bare?: boolean; className?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">;

/** Figma text field: #F9F9FF fill, 1px outline/60, radius 12, optional leading icon + trailing action. */
export function TextField({ label, icon, trailing, error, bare, className, ...input }: Props) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && <label htmlFor={id} className="text-xs font-semibold">{label}</label>}
      <div className="relative">
        {icon && <span aria-hidden className={cn("pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2", bare ? "text-outline" : "text-ink-2")}>{icon}</span>}
        <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined}
          className={cn("w-full rounded-md bg-canvas-alt py-3.5 pr-4 text-[13px] font-medium placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-brand", !bare && "border border-outline/60", icon ? "pl-11" : "pl-4", trailing && "pr-12", error && "border border-danger")}
          {...input} />
        {trailing && <span className="absolute top-1/2 right-2 -translate-y-1/2">{trailing}</span>}
      </div>
      {error && <p id={`${id}-e`} role="alert" className="text-[11px] font-semibold text-danger">{error}</p>}
    </div>
  );
}
