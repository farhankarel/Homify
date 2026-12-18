"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ClipboardCheck, Package, Plus, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const ACTIONS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/activity-plan?add=1", label: "Tambah Aktivitas", icon: ClipboardCheck },
  { href: "/inventory?add=1", label: "Tambah Inventaris", icon: Package },
  { href: "/articles?add=1", label: "Tambah Artikel", icon: BookOpen },
];

/** Floating "+" that opens a quick-add menu (activity, inventory item, library article). */
export function Fab({ label = "Tambah" }: { label?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {open && <button aria-label="Tutup menu" tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-[1px]" />}
      <div className="fixed right-4 bottom-20 z-40 flex flex-col items-end gap-3">
        {open && (
          <ul role="menu" aria-label={label} className="flex flex-col items-end gap-2">
            {ACTIONS.map((a) => (
              <li key={a.href} role="none">
                <Link role="menuitem" href={a.href} onClick={() => setOpen(false)} className="inline-flex h-12 items-center gap-3 rounded-full bg-card pr-5 pl-2 text-[13px] font-bold shadow-fab">
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-mint/60 text-brand"><a.icon className="size-[18px]" aria-hidden /></span>{a.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <button aria-label={open ? "Tutup menu" : label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}
          className="inline-flex h-12 items-center rounded-full bg-pill-green px-5 text-white shadow-fab transition active:scale-95">
          <Plus className={cn("size-5 transition-transform", open && "rotate-45")} aria-hidden />
        </button>
      </div>
    </>
  );
}
