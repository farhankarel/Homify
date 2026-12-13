"use client";

import { useState } from "react";
import { Check, Package, Search } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { InventoryOption } from "../types";

/** Figma "Related Inventory" sheet: search, location filter chips, checkable items, "Add Selected (n)". */
export function InventorySheet({ options, selected, onApply, onClose }: { options: InventoryOption[]; selected: string[]; onApply: (ids: string[]) => void; onClose: () => void }) {
  const [ids, setIds] = useState(selected);
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState<string | null>(null);
  const locations = [...new Set(options.map((o) => o.location).filter((l): l is string => !!l))];
  const list = options.filter((o) => (!loc || o.location === loc) && o.name.toLowerCase().includes(q.trim().toLowerCase()));
  const toggle = (id: string) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <BottomSheet title="Inventaris Terkait" onClose={onClose}>
      <SheetBody>
        <label className="flex items-center gap-2 rounded-full bg-canvas-alt px-4 py-3 ring-1 ring-outline/40">
          <Search className="size-4 text-ink-2" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari bahan kulkas atau barang rumah…" aria-label="Cari inventaris" className="w-full bg-transparent text-[13px] outline-none placeholder:text-ink-3" />
        </label>
        {locations.length > 0 && (
          <div className="mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
            {[null, ...locations].map((l) => (
              <button key={l ?? "all"} aria-pressed={loc === l} onClick={() => setLoc(l)} className={cn("h-9 shrink-0 rounded-full px-4 text-[13px] font-bold", loc === l ? "bg-brand text-white" : "bg-sunken text-ink-2")}>{l ?? "Semua"}</button>
            ))}
          </div>
        )}
        <ul className="mt-3 flex flex-col gap-2.5">
          {list.map((o) => {
            const on = ids.includes(o.id);
            return (
              <li key={o.id}>
                <button aria-pressed={on} onClick={() => toggle(o.id)} className={cn("flex w-full items-center gap-3 rounded-lg border p-3 text-left", on ? "border-brand/40 bg-mint/30" : "border-outline/40 bg-card")}>
                  <span className="inline-flex size-10 items-center justify-center rounded-md bg-sunken text-ink-2"><Package className="size-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{o.name}</span>
                    <span className="block text-[11px] text-ink-2">{o.location ?? o.category ?? "Barang"} • sisa {o.quantity} {o.unit ?? ""}</span>
                  </span>
                  <span className={cn("inline-flex size-6 items-center justify-center rounded-md border", on ? "border-brand bg-brand text-white" : "border-outline/60 bg-sunken")}>{on && <Check className="size-4" strokeWidth={3} aria-hidden />}</span>
                </button>
              </li>
            );
          })}
          {list.length === 0 && <li className="py-8 text-center text-sm text-ink-2">{options.length === 0 ? "Belum ada barang di Inventaris. Tambahkan dulu di Inventaris." : "Tidak ada barang yang cocok."}</li>}
        </ul>
      </SheetBody>
      <SheetFooter><Button size="lg" full onClick={() => onApply(ids)}>Tambahkan Terpilih ({ids.length})</Button></SheetFooter>
    </BottomSheet>
  );
}
