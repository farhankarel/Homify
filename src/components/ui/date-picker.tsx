"use client";

import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { MonthGrid, formatDateId } from "@/components/ui/month-grid";
import { cn } from "@/lib/utils/cn";

type Common = { min?: string; max?: string; today?: string; fallbackView?: string };

/** Bottom sheet with a month calendar (Traveloka / tiket.com style). Pick a day, then "Pilih Tanggal". */
export function DatePickerSheet({ value, onPick, onClose, title = "Pilih Tanggal", ...rest }: Common & { value: string; onPick: (d: string) => void; onClose: () => void; title?: string }) {
  const [draft, setDraft] = useState(value);
  return (
    <BottomSheet title={title} onClose={onClose}>
      <SheetBody>
        <MonthGrid value={draft} onChange={setDraft} {...rest} />
        {draft && <p className="mt-4 rounded-md bg-canvas-alt px-4 py-3 text-center text-[13px] font-semibold">{formatDateId(draft)}</p>}
      </SheetBody>
      <SheetFooter><Button size="lg" full disabled={!draft} onClick={() => onPick(draft)}>Pilih Tanggal</Button></SheetFooter>
    </BottomSheet>
  );
}

/** Field that shows the chosen date ("Selasa, 8 Oktober 2024") and opens the calendar sheet. */
export function DateField({ value, onChange, label, placeholder = "Pilih tanggal", className, ...rest }: Common & { value: string; onChange: (d: string) => void; label: string; placeholder?: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label={`${label}: ${value ? formatDateId(value) : placeholder}`} onClick={() => setOpen(true)} className={cn("flex w-full items-center gap-2 text-left", className)}>
        <CalendarDays className="size-4 shrink-0 text-ink-2" aria-hidden />
        <span className={cn("flex-1 truncate", !value && "text-ink-3")}>{value ? formatDateId(value) : placeholder}</span>
        <ChevronDown className="size-4 shrink-0 text-ink-2" aria-hidden />
      </button>
      {open && <DatePickerSheet value={value} title={label} onClose={() => setOpen(false)} onPick={(d) => { onChange(d); setOpen(false); }} {...rest} />}
    </>
  );
}
