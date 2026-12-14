"use client";

import { useState } from "react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import type { GroceryItem } from "../types";

/** Confirm the received quantity before the item is marked purchased and Inventory is updated (PRD 8.4). */
export function PurchaseSheet({ item, onDone, onClose }: { item: GroceryItem; onDone: (qty: number, updatedInventory: boolean) => void; onClose: () => void }) {
  const [qty, setQty] = useState(item.quantity);
  const [update, setUpdate] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true); setError(null);
    const { error } = await createClient().rpc("purchase_grocery_item", { p_id: item.id, p_quantity: qty, p_update_inventory: update });
    setBusy(false);
    if (error) { setError("Gagal menyimpan pembelian. Coba lagi."); return; }
    onDone(qty, update);
  }
  return (
    <BottomSheet title="Konfirmasi pembelian" onClose={onClose}>
      <SheetBody>
        <p className="text-[15px] font-bold">{item.name}</p>
        <div className="mt-3 flex items-center justify-between rounded-lg bg-sunken/60 p-4">
          <div><p className="text-sm font-bold">Jumlah diterima</p><p className="text-[11px] text-ink-2">Satuan: {item.unit ?? "pcs"}</p></div>
          <Stepper label="jumlah diterima" value={qty} min={1} onChange={setQty} />
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-lg bg-sunken/60 p-4">
          <div className="flex-1"><p className="text-sm font-bold">Tambahkan ke stok inventori</p><p className="text-[11px] text-ink-2">Stok barang ini bertambah {qty} {item.unit ?? ""}. Jika belum ada di Inventori, barang baru dibuat.</p></div>
          <button role="switch" aria-checked={update} aria-label="Tambahkan ke stok inventori" onClick={() => setUpdate((v) => !v)} className={cn("relative h-7 w-12 shrink-0 rounded-full transition", update ? "bg-brand" : "bg-outline/50")}>
            <span className={cn("absolute top-0.5 size-6 rounded-full bg-white shadow transition-all", update ? "left-[22px]" : "left-0.5")} />
          </button>
        </div>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter><Button size="lg" full disabled={busy} onClick={confirm}>{busy ? "Menyimpan…" : "Tandai sudah dibeli"}</Button></SheetFooter>
    </BottomSheet>
  );
}
