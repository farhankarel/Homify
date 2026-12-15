"use client";

import { useMemo, useState } from "react";
import { Check, PenLine, Search } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import type { Room } from "@/features/activity/types";
import { CATALOG, CATALOG_CATEGORIES, type CatalogItem } from "../catalog";
import type { Item } from "../types";

const key = (n: string, loc: string | null) => `${n.trim().toLowerCase()}|${loc ?? ""}`;

/** Pick products from the Indonesian grocery catalog instead of typing them; each pick becomes an Inventory item (qty 2, alert at 1) tagged with the matching room. */
export function CatalogSheet({ householdId, userId, rooms, items, onAdded, onManual, onClose }: {
  householdId: string; userId: string; rooms: Room[]; items: Item[]; onAdded: (added: Item[]) => void; onManual: () => void; onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const have = useMemo(() => new Set(items.map((i) => key(i.name, i.location))), [items]);
  const list = CATALOG.filter((c) => (!cat || c.category === cat) && c.name.toLowerCase().includes(q.trim().toLowerCase()));
  const id = (c: CatalogItem) => key(c.name, c.location);
  const toggle = (c: CatalogItem) => setPicked((p) => { const n = new Set(p); if (n.has(id(c))) n.delete(id(c)); else n.add(id(c)); return n; });

  async function add() {
    const chosen = CATALOG.filter((c) => picked.has(id(c)) && !have.has(id(c)));
    if (!chosen.length || busy) return;
    setBusy(true); setError(null);
    const supabase = createClient();
    const roomFor = (area: string) => rooms.find((r) => (r.category ?? r.name) === area)?.id ?? null;
    const rows = chosen.map((c) => ({ household_id: householdId, name: c.name, room_id: roomFor(c.area), location: c.location, unit: c.unit, quantity: 2, minimum_stock: 1, category: c.category, updated_at: new Date().toISOString() }));
    const { data, error } = await supabase.from("inventory_items").insert(rows).select("id, name, quantity, unit, minimum_stock, location, room_id");
    if (error || !data) { setError("Gagal menambahkan item. Coba lagi."); setBusy(false); return; }
    await supabase.from("inventory_transactions").insert(data.map((r) => ({ household_id: householdId, inventory_item_id: r.id, transaction_type: "add", quantity_change: Number(r.quantity), source: "catalog", created_by: userId })));
    onAdded(data.map((r) => ({ id: r.id, name: r.name, quantity: Number(r.quantity), unit: r.unit, minimum: Number(r.minimum_stock), location: r.location, roomId: r.room_id })));
  }

  const n = chosen_count(picked, have);
  return (
    <BottomSheet title="Pilih dari Katalog" onClose={onClose}>
      <SheetBody>
        <label className="flex items-center gap-2 rounded-full bg-canvas-alt px-4 py-3 ring-1 ring-outline/30">
          <Search className="size-4 text-ink-2" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari produk" placeholder="Cari produk, mis. Rinso, kecap…" className="w-full bg-transparent text-[13px] outline-none placeholder:text-ink-3" />
        </label>
        <div role="tablist" aria-label="Kategori" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {[null, ...CATALOG_CATEGORIES].map((c) => (
            <button key={c ?? "all"} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={cn("h-8 shrink-0 rounded-full px-3.5 text-xs font-bold", cat === c ? "bg-brand text-white" : "bg-sunken text-ink-2")}>{c ?? "Semua"}</button>
          ))}
        </div>
        <ul className="mt-3 flex flex-col gap-1.5">
          {list.map((c) => {
            const exists = have.has(id(c)); const on = picked.has(id(c));
            return (
              <li key={id(c)}>
                <button disabled={exists} onClick={() => toggle(c)} aria-pressed={on || exists}
                  className={cn("flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left", on ? "border-brand bg-mint/30" : "border-outline/30 bg-canvas-alt", exists && "opacity-50")}>
                  <span className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-xs", on || exists ? "bg-brand-accent text-white" : "bg-tint ring-1 ring-outline/40")}>{(on || exists) && <Check className="size-4" strokeWidth={3} aria-hidden />}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{c.name}</span><span className="block text-[11px] text-ink-2">{c.category} • {c.location} • {c.unit}</span></span>
                  {exists && <span className="text-[11px] font-semibold text-ink-2">Sudah ada</span>}
                </button>
              </li>
            );
          })}
          {list.length === 0 && <li className="py-6 text-center text-sm text-ink-2">Produk tidak ditemukan. Tambahkan sendiri di bawah.</li>}
        </ul>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter>
        <div className="flex flex-col gap-2">
          <Button size="lg" full disabled={n === 0 || busy} onClick={add}>{busy ? "Menambahkan…" : n ? `Tambah ${n} item` : "Pilih item"}</Button>
          <button onClick={onManual} className="inline-flex h-9 items-center justify-center gap-1.5 text-xs font-bold text-brand"><PenLine className="size-4" aria-hidden />Tidak ada di daftar? Tambah sendiri</button>
        </div>
      </SheetFooter>
    </BottomSheet>
  );
}

function chosen_count(picked: Set<string>, have: Set<string>) { let n = 0; for (const k of picked) if (!have.has(k)) n++; return n; }
