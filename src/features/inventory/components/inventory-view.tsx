"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Archive, Droplets, FileUp, Package, Plus, Refrigerator, Search, ShoppingCart, Wheat, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/shared/badge";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { createClient } from "@/lib/supabase/client";
import { roomIcon } from "@/lib/room-icons";
import { cn } from "@/lib/utils/cn";
import type { Room } from "@/features/activity/types";
import { stockOf, type Item } from "../types";
import { ItemSheet } from "./item-sheet";

const locIcon: Record<string, LucideIcon> = { Fridge: Refrigerator, Freezer: Refrigerator, Pantry: Wheat, Sink: Droplets, Cabinet: Archive, Shelf: Archive };
type Props = { householdId: string; userId: string; rooms: Room[]; initial: Item[]; canManage: boolean; openNew?: boolean; groceryCount: number };

export function InventoryView({ householdId, userId, rooms, initial, canManage, openNew, groceryCount }: Props) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [restocking, setRestocking] = useState(false);
  const [sheet, setSheet] = useState<null | "new" | Item>(openNew && canManage ? "new" : null);
  useEffect(() => { if (openNew) window.history.replaceState(null, "", "/inventory"); }, [openNew]); // drop ?add=1 so a refresh does not reopen the sheet
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const low = items.filter((i) => stockOf(i) !== "in_stock");
  const list = items.filter((i) => (!roomId || i.roomId === roomId) && i.name.toLowerCase().includes(q.trim().toLowerCase()));

  /** PRD 7.7: low / out items go to the Grocery list (no duplicates: items already open there are skipped). */
  async function restock() {
    setRestocking(true); setError(null);
    const supabase = createClient();
    const { data: openRows } = await supabase.from("grocery_items").select("inventory_item_id, name").eq("household_id", householdId).eq("is_purchased", false);
    const have = new Set((openRows ?? []).flatMap((r) => [r.inventory_item_id as string | null, `n:${(r.name as string).trim().toLowerCase()}`]));
    const rows = low.filter((i) => !have.has(i.id) && !have.has(`n:${i.name.trim().toLowerCase()}`))
      .map((i) => ({ household_id: householdId, name: i.name, quantity: Math.max(i.minimum * 2 - i.quantity, 1), unit: i.unit, source: "inventory" as const, inventory_item_id: i.id }));
    if (rows.length) {
      const { error } = await supabase.from("grocery_items").insert(rows);
      if (error && error.code !== "23505") { setError("Gagal menambahkan ke daftar belanja. Coba lagi."); setRestocking(false); return; }
    }
    router.push("/grocery");
  }

  async function adjust(i: Item, qty: number) {
    if (qty < 0 || busyId) return;
    setBusyId(i.id); setError(null);
    const supabase = createClient();
    const { error } = await supabase.from("inventory_items").update({ quantity: qty, updated_at: new Date().toISOString() }).eq("id", i.id);
    if (error) { setError("Couldn't update the quantity. Please try again."); setBusyId(null); return; }
    setItems((p) => p.map((x) => (x.id === i.id ? { ...x, quantity: qty } : x)));
    await supabase.from("inventory_transactions").insert({ household_id: householdId, inventory_item_id: i.id, transaction_type: qty > i.quantity ? "add" : "use", quantity_change: qty - i.quantity, source: "manual", created_by: userId });
    setBusyId(null);
  }

  return (
    <main className="px-4 pt-3 pb-6">
      <header className="relative flex h-10 items-center">
        <button aria-label="Back" onClick={() => router.push("/home")} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-sunken"><ArrowLeft className="size-6" aria-hidden /></button>
        <h1 className="absolute inset-x-12 text-center text-[17px] font-bold tracking-[-0.425px]">Inventory</h1>
        <Link href="/grocery" aria-label={`Daftar belanja${groceryCount ? `, ${groceryCount} item` : ""}`} className="relative ml-auto inline-flex size-10 items-center justify-center rounded-full hover:bg-sunken">
          <ShoppingCart className="size-6" aria-hidden />
          {groceryCount > 0 && <span className="absolute top-0.5 right-0 inline-flex min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] leading-4 font-bold text-white">{groceryCount}</span>}
        </Link>
      </header>

      <label className="mt-3 flex items-center gap-2 rounded-full bg-card px-4 py-3 shadow-card">
        <Search className="size-4 text-ink-2" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search inventory items" placeholder="Search inventory items…" className="w-full bg-transparent text-[13px] outline-none placeholder:text-ink-3" />
      </label>

      {canManage && (
        <div className="mt-4 flex flex-col gap-3">
          <section className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card">
            <div className="flex gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-mint/50 text-brand"><FileUp className="size-5" aria-hidden /></span>
              <div><h2 className="text-[15px] leading-5 font-bold">Upload Shopping Receipt</h2><p className="mt-1 text-xs text-ink-2">Upload your latest shopping receipt and let Homify detect products and quantities automatically.</p></div>
            </div>
            <Button full onClick={() => setNote("Receipt scanning isn't available yet. Use Add Inventory for now.")}><FileUp className="size-4" aria-hidden />Upload Receipt</Button>
            {note && <p role="status" className="text-center text-xs font-semibold text-ink-2">{note}</p>}
          </section>
          <section className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card">
            <div className="flex gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-peach/60 text-peach-strong"><Plus className="size-5" aria-hidden /></span>
              <div><h2 className="text-[15px] leading-5 font-bold">Add Manually</h2><p className="mt-1 text-xs text-ink-2">Add product names, categories, and quantities yourself.</p></div>
            </div>
            <Button variant="tonal" full onClick={() => setSheet("new")}><Plus className="size-4" aria-hidden />Add Inventory</Button>
          </section>
        </div>
      )}

      <div role="tablist" aria-label="Rooms" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <button role="tab" aria-selected={!roomId} onClick={() => setRoomId(null)} className={cn("h-9 shrink-0 rounded-full px-4 text-xs font-bold", !roomId ? "bg-brand text-white shadow-float" : "bg-card text-ink-2 shadow-card")}>All ({items.length})</button>
        {rooms.map((r) => {
          const Icon = roomIcon(r.category ?? r.name); const on = roomId === r.id;
          return <button key={r.id} role="tab" aria-selected={on} onClick={() => setRoomId(on ? null : r.id)} className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold", on ? "bg-brand text-white shadow-float" : "bg-card text-ink-2 shadow-card")}><Icon className="size-4" aria-hidden />{r.name}</button>;
        })}
      </div>

      {low.length > 0 && (
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-peach/60 p-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-card text-peach-strong"><AlertTriangle className="size-5" aria-hidden /></span>
          <div className="flex-1"><p className="text-sm font-bold">{low.length} {low.length === 1 ? "item" : "items"} running low</p><p className="text-[11px] text-ink-2">Needs restocking soon</p></div>
          {canManage ? <Button variant="warning" size="sm" disabled={restocking} onClick={restock}>{restocking ? "Menambahkan…" : "Tambah ke Belanja"}</Button> : <Link href="/grocery" className="text-xs font-bold text-brand">Lihat belanja</Link>}
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}

      {items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-lg bg-card p-8 text-center shadow-card">
          <Package className="size-8 text-ink-3" aria-hidden />
          <h2 className="text-[15px] font-bold">Inventaris masih kosong</h2>
          <p className="text-sm text-ink-2">{canManage ? "Tambahkan stok rumah agar kami bisa mengingatkan saat barang menipis." : "Belum ada barang. Minta owner atau dewasa untuk menambahkan."}</p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {list.map((i) => {
            const s = stockOf(i); const Icon = (i.location && locIcon[i.location]) || Package; const room = rooms.find((r) => r.id === i.roomId);
            return (
              <li key={i.id} className="flex items-center gap-3 rounded-lg bg-card p-3.5 shadow-card">
                <span aria-hidden className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-md", s === "in_stock" ? "bg-mint/50 text-brand" : "bg-peach/60 text-peach-strong")}><Icon className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {canManage ? <button onClick={() => setSheet(i)} className="text-left text-[15px] leading-5 font-semibold">{i.name}</button> : <span className="text-[15px] leading-5 font-semibold">{i.name}</span>}
                    <Badge tone={s === "in_stock" ? "mint" : s === "low" ? "peach" : "danger"}>{s === "in_stock" ? "In Stock" : s === "low" ? "Low Stock" : "Out of Stock"}</Badge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-ink-2">{i.quantity} {i.unit ?? ""} left{i.location ? ` • ${i.location}` : ""}</p>
                  {room && <span className="mt-1 inline-block rounded-full bg-periwinkle px-2 py-0.5 text-[10px] font-semibold text-ink-2">{room.name}</span>}
                </div>
                {canManage ? <Stepper label={`${i.name} quantity`} value={i.quantity} disabled={busyId === i.id} onChange={(v) => adjust(i, v)} /> : <span className="text-sm font-bold tabular-nums">{i.quantity}</span>}
              </li>
            );
          })}
          {list.length === 0 && <li className="rounded-lg bg-card p-5 text-center text-sm text-ink-2 shadow-card">Tidak ada barang yang cocok.</li>}
        </ul>
      )}

      {sheet && (
        <ItemSheet householdId={householdId} userId={userId} rooms={rooms} items={items} item={sheet === "new" ? undefined : sheet} onClose={() => setSheet(null)}
          onSaved={(it, isNew) => { setItems((p) => (isNew ? [...p, it].sort((a, b) => a.name.localeCompare(b.name)) : p.map((x) => (x.id === it.id ? it : x)))); setSheet(null); }}
          onDeleted={(id) => { setItems((p) => p.filter((x) => x.id !== id)); setSheet(null); }} />
      )}
    </main>
  );
}
