"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** − count + control (Figma inventory/sheet quantity stepper). */
export function Stepper({ value, onChange, min = 0, label, disabled, className, plain }: { plain?: boolean; value: number; onChange: (v: number) => void; min?: number; label: string; disabled?: boolean; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn(plain ? "inline-flex items-center gap-3" : "inline-flex items-center gap-2 rounded-full bg-card p-1 shadow-card", className)}>
      <button type="button" aria-label={`Decrease ${label}`} disabled={disabled || value <= min} onClick={() => onChange(value - 1)} className="inline-flex size-8 items-center justify-center rounded-full bg-sunken disabled:opacity-40"><Minus className="size-4" aria-hidden /></button>
      <span aria-live="polite" className="min-w-5 text-center text-sm font-bold tabular-nums">{value}</span>
      <button type="button" aria-label={`Increase ${label}`} disabled={disabled} onClick={() => onChange(value + 1)} className={cn("inline-flex size-8 items-center justify-center rounded-full disabled:opacity-40", plain ? "bg-sunken" : "bg-mint text-on-mint")}><Plus className="size-4" aria-hidden /></button>
    </div>
  );
}
