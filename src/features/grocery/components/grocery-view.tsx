"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarPlus, Check, PenLine, Plus, Share2, ShoppingCart, Trash2 } from "lucide-react";
import { Badge } from "@/components/shared/badge";
import { ProgressBar } from "@/components/shared/progress-bar";
import { SwipeAction, SwipeCard } from "@/components/ui/swipe-card";
import { useOrigin } from "@/lib/use-origin";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { groceryActivityNote, groceryShareText, whatsappUrl } from "../share";
import { SOURCE_LABEL, type GroceryItem } from "../types";
import { GroceryItemSheet } from "./item-sheet";
import { PurchaseSheet } from "./purchase-sheet";

const tone = { inventory: "peach", meal: "teal", manual: "periwinkle" } as const;

/** Grocery list (PRD §8; no Figma frame exists, so it reuses the Inventory/Activity patterns). Items come from Inventory, Meal Plan or manual input. */
export function GroceryView({ householdId, initial, canManage }: { householdId: string; initial: GroceryItem[]; canManage: boolean }) {
  const router = useRouter();
  const origin = useOrigin();
  const [items, setItems] = useState(initial);
  const [sheet, setSheet] = useState<null | "new" | GroceryItem>(null);
  const [buying, setBuying] = useState<GroceryItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const open = items.filter((i) => !i.purchased);
  const bought = items.filter((i) => i.purchased);

  async function remove(i: GroceryItem) {
    setError(null);
    const { error } = await createClient().from("grocery_items").delete().eq("id", i.id);
    if (error) { setError("Gagal menghapus. Coba lagi."); return; }
    setItems((p) => p.filter((x) => x.id !== i.id));
  }
  async function clearBought() {
    setBusy(true); setError(null);
    const { error } = await createClient().from("grocery_items").delete().eq("household_id", householdId).eq("is_purchased", true);
    setBusy(false);
    if (error) { setError("Gagal membersihkan daftar. Coba lagi."); return; }
    setItems((p) => p.filter((x) => !x.purchased));
  }

  const row = (i: GroceryItem) => (
    <li key={i.id}>
      <SwipeCard disabled={!canManage} actions={<>
        {!i.purchased && <SwipeAction label={`Ubah ${i.name}`} onClick={() => setSheet(i)}><PenLine className="size-[18px]" aria-hidden /></SwipeAction>}
        <SwipeAction label={`Hapus ${i.name}`} tone="danger" onClick={() => remove(i)}><Trash2 className="size-[18px]" aria-hidden /></SwipeAction>
      </>}>
        <div className="flex items-center gap-3 px-4 py-3.5">
          {canManage ? (
            <button role="checkbox" aria-checked={i.purchased} aria-label={i.purchased ? `${i.name} sudah dibeli` : `Tandai ${i.name} sudah dibeli`} disabled={i.purchased} onClick={() => setBuying(i)}
              className={cn("relative inline-flex size-6 shrink-0 items-center justify-center rounded-xs text-white before:absolute before:-inset-2.5 before:content-['']", i.purchased ? "bg-brand-accent" : "bg-tint ring-1 ring-outline/40")}>
              {i.purchased && <Check className="size-4" strokeWidth={3} aria-hidden />}
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            <p className={cn("text-base leading-6 font-semibold", i.purchased && "text-ink-3 line-through")}>{i.name}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge tone="periwinkle" className="bg-sunken px-2.5 py-1 text-[11px] leading-3 font-semibold text-ink">{i.quantity} {i.unit ?? ""}</Badge>
              <Badge tone={tone[i.source]} className="px-2.5 py-1 text-[11px] leading-3 font-semibold">{SOURCE_LABEL[i.source]}</Badge>
              {i.category && <span className="text-[11px] text-ink-2">{i.category}</span>}
            </div>
          </div>
        </div>
      </SwipeCard>
    </li>
  );

  return (
    <main className="px-4 pt-3 pb-6">
      <header className="relative flex h-10 items-center">
        <button aria-label="Kembali" onClick={() => router.push("/inventory")} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-sunken"><ArrowLeft className="size-6" aria-hidden /></button>
        <h1 className="absolute inset-x-12 text-center text-[17px] font-bold tracking-[-0.425px]">Daftar Belanja</h1>
        <span className="flex-1" />
        {open.length === 0
          ? <span aria-disabled aria-label="Bagikan via WhatsApp (tidak ada barang)" className="inline-flex size-10 items-center justify-center text-ink-3"><Share2 className="size-6" aria-hidden /></span>
          : <a href={whatsappUrl(groceryShareText(items, origin ? `${origin}/grocery` : undefined))} target="_blank" rel="noopener noreferrer" aria-label="Bagikan via WhatsApp" className="inline-flex size-10 items-center justify-center rounded-full hover:bg-sunken"><Share2 className="size-6" aria-hidden /></a>}
      </header>

      <section className="mt-4 flex items-center gap-3 rounded-lg bg-card p-4 shadow-card" aria-label="Ringkasan belanja">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-mint/50 text-brand"><ShoppingCart className="size-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] leading-5 font-bold">{open.length === 0 ? (items.length ? "Semua sudah dibeli" : "Belum ada barang") : `${open.length} item belum dibeli`}</p>
          <p className="mt-0.5 text-[11px] text-ink-2">{bought.length} dari {items.length} sudah dibeli</p>
          <ProgressBar className="mt-2" value={bought.length} max={Math.max(items.length, 1)} label="Progres belanja" />
        </div>
      </section>

      {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      {note && <p role="status" className="mt-3 rounded-md bg-mint/30 px-4 py-3 text-xs font-semibold text-on-mint">{note}</p>}

      {items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-lg bg-card p-8 text-center shadow-card">
          <ShoppingCart className="size-8 text-ink-3" aria-hidden />
          <h2 className="text-[15px] font-bold">Daftar belanja kosong</h2>
          <p className="text-sm text-ink-2">Barang yang menipis di Inventori dan bahan yang kurang di Meal Plan bisa ditambahkan ke sini, atau tambahkan sendiri.</p>
        </div>
      ) : (
        <>
          {open.length > 0 && <ul className="mt-4 flex flex-col gap-3">{open.map(row)}</ul>}
          {bought.length > 0 && (
            <section className="mt-6" aria-label="Sudah dibeli">
              <div className="mb-2 flex items-center justify-between px-1">
                <h2 className="text-[13px] font-bold text-ink-2">Sudah dibeli ({bought.length})</h2>
                {canManage && <button disabled={busy} onClick={clearBought} className="text-xs font-bold text-danger">Bersihkan</button>}
              </div>
              <ul className="flex flex-col gap-3">{bought.map(row)}</ul>
            </section>
          )}
        </>
      )}

      {canManage && open.length > 0 && (
        <Link href={`/activity-plan/new?${new URLSearchParams({ title: "Belanja", note: groceryActivityNote(items) })}`} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-mint/40 text-sm font-bold text-brand"><CalendarPlus className="size-5" aria-hidden />Jadwalkan belanja di Activity</Link>
      )}
      {canManage && <button onClick={() => setSheet("new")} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sunken text-sm font-bold text-ink"><Plus className="size-5 text-brand" aria-hidden />Tambah Item</button>}

      {sheet && (
        <GroceryItemSheet householdId={householdId} items={items} item={sheet === "new" ? undefined : sheet} onClose={() => setSheet(null)}
          onSaved={(it, isNew) => { setItems((p) => (isNew ? [it, ...p] : p.map((x) => (x.id === it.id ? it : x)))); setSheet(null); }} />
      )}
      {buying && (
        <PurchaseSheet item={buying} onClose={() => setBuying(null)}
          onDone={(qty, updated) => {
            setItems((p) => p.map((x) => (x.id === buying.id ? { ...x, purchased: true, quantity: qty } : x)));
            setNote(updated ? `${buying.name} dibeli dan stok inventori diperbarui.` : `${buying.name} ditandai sudah dibeli (stok inventori tidak diubah).`);
            setBuying(null); router.refresh();
          }} />
      )}
    </main>
  );
}
