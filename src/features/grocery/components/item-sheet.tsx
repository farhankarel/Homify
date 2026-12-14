"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { createClient } from "@/lib/supabase/client";
import { UNITS } from "@/features/inventory/options";
import { CATEGORIES, norm, type GroceryItem } from "../types";

const select = "w-full appearance-none rounded-md bg-sunken py-3.5 pr-10 pl-4 text-[13px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand";

/** Add or edit a shopping item. Open items are unique by name (also enforced by the database). */
export function GroceryItemSheet({ householdId, items, item, onSaved, onClose }: { householdId: string; items: GroceryItem[]; item?: GroceryItem; onSaved: (i: GroceryItem, isNew: boolean) => void; onClose: () => void }) {
  const [name, setName] = useState(item?.name ?? "");
  const [qty, setQty] = useState(item?.quantity ?? 1);
  const [unit, setUnit] = useState(item?.unit ?? "pcs");
  const [category, setCategory] = useState(item?.category ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const clean = name.trim().slice(0, 120);
    if (!clean || busy) return;
    if (items.some((i) => !i.purchased && i.id !== item?.id && norm(i.name) === norm(clean))) { setError(`"${clean}" sudah ada di daftar belanja.`); return; }
    setBusy(true); setError(null);
    const supabase = createClient();
    const row = { name: clean, quantity: qty, unit, category: category || null };
    const res = item
      ? await supabase.from("grocery_items").update(row).eq("id", item.id).select("id").single()
      : await supabase.from("grocery_items").insert({ ...row, household_id: householdId, source: "manual" }).select("id").single();
    if (res.error) { setError(res.error.code === "23505" ? `"${clean}" sudah ada di daftar belanja.` : "Gagal menyimpan. Coba lagi."); setBusy(false); return; }
    onSaved({ id: res.data.id, ...row, source: item?.source ?? "manual", purchased: item?.purchased ?? false, inventoryItemId: item?.inventoryItemId ?? null }, !item);
  }

  return (
    <BottomSheet title={item ? "Ubah Item" : "Tambah Item Belanja"} onClose={onClose}>
      <SheetBody>
        <label htmlFor="g-name" className="text-[13px] font-bold">Nama barang</label>
        <input id="g-name" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder="mis. Minyak goreng, Telur…"
          className="mt-2 w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 placeholder:text-ink-3 focus-visible:ring-2 focus-visible:ring-brand" />
        <div className="mt-4 grid grid-cols-[1fr_1fr] gap-3">
          <div>
            <p className="text-[13px] font-bold">Jumlah</p>
            <Stepper label="jumlah" className="mt-2" value={qty} min={1} onChange={setQty} />
          </div>
          <div>
            <label htmlFor="g-unit" className="text-[13px] font-bold">Satuan</label>
            <div className="relative mt-2"><select id="g-unit" value={unit} onChange={(e) => setUnit(e.target.value)} className={select}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select><ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" /></div>
          </div>
        </div>
        <label htmlFor="g-cat" className="mt-4 block text-[13px] font-bold">Kategori (opsional)</label>
        <div className="relative mt-2"><select id="g-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={select}><option value="">Tanpa kategori</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select><ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" /></div>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter><Button size="lg" full disabled={!name.trim() || busy} onClick={save}>{busy ? "Menyimpan…" : "Simpan"}</Button></SheetFooter>
    </BottomSheet>
  );
}
