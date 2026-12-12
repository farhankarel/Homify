"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Pencil, Sparkles, Trash2 } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { useOnboarding, type ReceiptItem } from "../context";

export function ReviewStep() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [items, setItems] = useState<ReceiptItem[]>(state.inventory.receipt);
  const [editing, setEditing] = useState<string | null>(null);
  const seq = useRef(100);
  const empty = state.inventory.mode !== "receipt";

  useEffect(() => { if (empty) router.replace("/onboarding/inventory/receipt"); }, [empty, router]);
  const patch = (id: string, p: Partial<ReceiptItem>) => setItems((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const inp = "rounded-md border border-outline/60 bg-canvas-alt px-2 py-1 text-xs font-semibold";

  return (
    <Screen>
      <FlowTopBar title="Review Detected Items" green />
      <main className="flex flex-col gap-3 px-4 pt-4">
        <p className="flex items-center gap-3 rounded-lg bg-card p-3 text-xs shadow-card"><span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-mint/50 text-brand"><Sparkles className="size-4" aria-hidden /></span>{items.length} items detected from your receipt. Review and edit before saving.</p>
        <ul className="flex flex-col gap-3">
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 rounded-lg bg-card p-3.5 shadow-card">
              <div className="min-w-0 flex-1">
                {editing === it.id ? (
                  <div className="flex flex-col gap-1.5">
                    <input aria-label="Item name" autoFocus className={inp} value={it.name} placeholder="Item name" onChange={(e) => patch(it.id, { name: e.target.value })} />
                    <div className="flex gap-1.5"><input aria-label="Quantity" className={`${inp} w-1/2`} value={it.qty} placeholder="Qty" onChange={(e) => patch(it.id, { qty: e.target.value })} /><input aria-label="Price" className={`${inp} w-1/2`} value={it.price} placeholder="Rp" onChange={(e) => patch(it.id, { price: e.target.value })} /></div>
                  </div>
                ) : (
                  <>
                    <p className="text-[15px] leading-5 font-bold">{it.name || "Untitled item"}</p>
                    <p className="mt-1 flex items-center gap-2 text-[11px] font-semibold"><span className="text-ink-2">Qty: <b className="text-ink">{it.qty || "—"}</b></span><span aria-hidden className="size-1 rounded-full bg-outline" /><span className="text-brand">{it.price}</span></p>
                  </>
                )}
              </div>
              <button aria-label={editing === it.id ? "Done editing" : `Edit ${it.name}`} onClick={() => setEditing(editing === it.id ? null : it.id)} className="inline-flex size-9 items-center justify-center rounded-full">{editing === it.id ? <Check className="size-4 text-brand" /> : <Pencil className="size-4" />}</button>
              <button aria-label={`Delete ${it.name}`} onClick={() => setItems((l) => l.filter((i) => i.id !== it.id))} className="inline-flex size-9 items-center justify-center rounded-full"><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
        <button onClick={() => { const id = `new-${seq.current++}`; setItems((l) => [...l, { id, name: "", qty: "", price: "" }]); setEditing(id); }} className="flex h-12 items-center justify-center rounded-lg border-2 border-dashed border-outline text-[13px] font-bold text-ink-2">+ Add Item</button>
      </main>
      <ScreenFooter><Button size="lg" full disabled={items.length === 0} onClick={() => { update({ inventory: { ...state.inventory, receipt: items.filter((i) => i.name.trim()) } }); router.push("/onboarding/done"); }}>Continue</Button></ScreenFooter>
    </Screen>
  );
}
