"use client";

import { useState } from "react";
import { BellRing, CircleCheck, ChevronDown } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { createClient } from "@/lib/supabase/client";
import { roomIcon } from "@/lib/room-icons";
import { cn } from "@/lib/utils/cn";
import type { Room } from "@/features/activity/types";
import { DEFAULT_SUGGESTIONS, LOCATIONS, SUGGESTIONS, UNITS } from "../options";
import type { Item } from "../types";

const select = "w-full appearance-none rounded-md bg-sunken py-3.5 pr-10 pl-4 text-[13px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand";

/** Figma "Add New Item" sheet. With `item` it edits that item (adds a delete action). */
export function ItemSheet({ householdId, userId, rooms, items, item, onSaved, onDeleted, onClose }: {
  householdId: string; userId: string; rooms: Room[]; items: Item[]; item?: Item;
  onSaved: (i: Item, isNew: boolean) => void; onDeleted: (id: string) => void; onClose: () => void;
}) {
  const [roomId, setRoomId] = useState<string | null>(item?.roomId ?? null);
  const [name, setName] = useState(item?.name ?? "");
  const [location, setLocation] = useState(item?.location ?? "Pantry");
  const [unit, setUnit] = useState(item?.unit ?? "pcs");
  const [qty, setQty] = useState(item?.quantity ?? 1);
  const [alertOn, setAlertOn] = useState(item ? item.minimum > 0 : true);
  const [min, setMin] = useState(item && item.minimum > 0 ? item.minimum : 1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const room = rooms.find((r) => r.id === roomId);
  const suggestions = (room && SUGGESTIONS[room.category ?? room.name]) || DEFAULT_SUGGESTIONS;
  const valid = name.trim().length > 0;

  async function save() {
    if (!valid || busy) return;
    const clean = name.trim().slice(0, 80);
    if (items.some((i) => i.id !== item?.id && i.name.toLowerCase() === clean.toLowerCase() && (i.location ?? "") === location)) {
      setError(`"${clean}" is already in ${location}. Adjust its quantity from the list instead.`); return;
    }
    setBusy(true); setError(null);
    const supabase = createClient();
    const row = { household_id: householdId, name: clean, room_id: roomId, location, unit, quantity: qty, minimum_stock: alertOn ? min : 0, updated_at: new Date().toISOString() };
    const res = item
      ? await supabase.from("inventory_items").update(row).eq("id", item.id).select("id").single()
      : await supabase.from("inventory_items").insert(row).select("id").single();
    if (res.error) { setError("Couldn't save the item. Please try again."); setBusy(false); return; }
    const delta = qty - (item?.quantity ?? 0);
    if (delta !== 0) await supabase.from("inventory_transactions").insert({ household_id: householdId, inventory_item_id: res.data.id, transaction_type: item ? "adjust" : "add", quantity_change: delta, source: "manual", created_by: userId });
    onSaved({ id: res.data.id, name: clean, quantity: qty, unit, minimum: row.minimum_stock, location, roomId }, !item);
  }
  async function remove() {
    if (!item) return;
    setBusy(true); setError(null);
    const { error } = await createClient().from("inventory_items").delete().eq("id", item.id);
    if (error) { setError("Couldn't delete the item. Please try again."); setBusy(false); return; }
    onDeleted(item.id);
  }

  return (
    <BottomSheet title={item ? "Edit Item" : "Add New Item"} onClose={onClose}>
      <SheetBody>
        {rooms.length > 0 && (
          <>
            <p className="text-[13px] font-bold">Room Tag</p>
            <div role="radiogroup" aria-label="Room tag" className="mt-2 flex flex-wrap gap-2">
              {rooms.map((r) => {
                const Icon = roomIcon(r.category ?? r.name); const on = r.id === roomId;
                return (
                  <button key={r.id} role="radio" aria-checked={on} onClick={() => setRoomId(on ? null : r.id)}
                    className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold", on ? "border-brand/40 bg-mint/60 text-on-mint" : "border-outline/50 bg-canvas-alt text-ink-2")}>
                    <Icon className="size-4" aria-hidden />{r.name}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <label htmlFor="item-name" className="mt-4 block text-[13px] font-bold">Item Name</label>
        <input id="item-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="e.g., Minyak Goreng, Sabun Cuci Piring…"
          className="mt-2 w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 placeholder:text-ink-3 focus-visible:ring-2 focus-visible:ring-brand" />
        <p className="mt-3 text-[11px] text-ink-2">Suggestions:</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {suggestions.map((s) => <button key={s} onClick={() => setName(s)} className="h-8 rounded-full bg-canvas-alt px-3 text-[11px] font-semibold ring-1 ring-outline/40">{s}</button>)}
        </div>

        <div className="mt-4 grid grid-cols-[1.4fr_1fr] gap-3">
          <div>
            <label htmlFor="item-loc" className="text-[13px] font-bold">Storage Location</label>
            <div className="relative mt-2"><select id="item-loc" value={location} onChange={(e) => setLocation(e.target.value)} className={select}>{LOCATIONS.map((l) => <option key={l}>{l}</option>)}</select><ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" /></div>
          </div>
          <div>
            <label htmlFor="item-unit" className="text-[13px] font-bold">Unit</label>
            <div className="relative mt-2"><select id="item-unit" value={unit} onChange={(e) => setUnit(e.target.value)} className={select}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select><ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" /></div>
          </div>
        </div>

        <div className="mt-4 rounded-lg bg-sunken/60 p-4">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-bold">Initial Quantity</p><p className="text-[11px] text-ink-2">Current stock on hand</p></div>
            <Stepper label="quantity" value={qty} onChange={setQty} />
          </div>
          <hr className="my-3 border-outline/30" />
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-md bg-peach/60 text-peach-strong"><BellRing className="size-5" aria-hidden /></span>
            <div className="flex-1"><p className="text-sm font-bold">Low Stock Alert</p><p className="text-[11px] text-ink-2">Notify when running low</p></div>
            <button role="switch" aria-checked={alertOn} aria-label="Low stock alert" onClick={() => setAlertOn((v) => !v)} className={cn("relative h-7 w-12 rounded-full transition", alertOn ? "bg-brand" : "bg-outline/50")}>
              <span className={cn("absolute top-0.5 size-6 rounded-full bg-white shadow transition-all", alertOn ? "left-[22px]" : "left-0.5")} />
            </button>
          </div>
          {alertOn && (
            <div className="mt-3 flex items-center justify-between pl-[52px]">
              <p className="text-xs font-semibold text-ink-2">Alert when below:</p>
              <Stepper label="alert threshold" value={min} min={1} onChange={setMin} />
            </div>
          )}
        </div>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter>
        <div className="flex flex-col gap-2">
          <Button size="lg" full disabled={!valid || busy} onClick={save}>{busy ? "Saving…" : <><CircleCheck className="size-5" aria-hidden />Save Item</>}</Button>
          {item && (confirmDelete
            ? <div className="flex items-center justify-center gap-3 text-xs font-bold"><span>Delete “{item.name}”?</span><button disabled={busy} onClick={remove} className="text-danger">Yes, delete</button><button onClick={() => setConfirmDelete(false)}>Cancel</button></div>
            : <button onClick={() => setConfirmDelete(true)} className="h-9 text-xs font-bold text-danger">Delete item</button>)}
        </div>
      </SheetFooter>
    </BottomSheet>
  );
}
