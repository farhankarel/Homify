"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { FRIDGE_CATEGORIES, FRIDGE_ITEMS } from "../data";
import { TOTAL_STEPS, useOnboarding } from "../context";

export function ManualStep() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [cat, setCat] = useState<(typeof FRIDGE_CATEGORIES)[number]>("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>(state.inventory.manual);
  const [custom, setCustom] = useState<string[]>(() => state.inventory.manual.filter((n) => !FRIDGE_ITEMS.some((f) => f.name === n)));

  const toggle = (n: string) => setSel((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  const query = q.trim().toLowerCase();
  const all = [...FRIDGE_ITEMS, ...custom.map((name) => ({ name, cat: "Pantry" as const }))];
  const visible = all.filter((i) => (cat === "All" || i.cat === cat) && i.name.toLowerCase().includes(query));
  const canAdd = query.length > 1 && !all.some((i) => i.name.toLowerCase() === query);
  const addCustom = () => { const n = q.trim(); setCustom((c) => [...c, n]); setSel((p) => [...p, n]); setQ(""); };
  const save = (skip: boolean) => { update({ inventory: { ...state.inventory, mode: skip || !sel.length ? "none" : "manual", manual: skip ? [] : sel } }); router.push("/onboarding/done"); };

  return (
    <Screen>
      <FlowTopBar step={4} total={TOTAL_STEPS} />
      <main className="px-4 pt-4">
        <label className="relative block">
          <span className="sr-only">Search inventory</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-ink-2" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search inventory..." className="w-full rounded-full bg-white py-3 pr-4 pl-10 text-sm font-semibold shadow-soft placeholder:text-ink-3 focus-visible:outline-2 focus-visible:outline-brand" />
        </label>
        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {FRIDGE_CATEGORIES.map((c) => <Chip key={c} selected={cat === c} className="h-8 px-3.5 text-xs" onClick={() => setCat(c)}>{c}</Chip>)}
        </div>
        <div className="mt-4 mb-3 flex items-center justify-between"><h2 className="text-[15px] font-bold">Your Fridge</h2><span className="text-[11px] font-semibold text-ink-2">{sel.length} {sel.length === 1 ? "item" : "items"} selected</span></div>
        <ul className="flex flex-wrap gap-2.5 pb-6">
          {visible.map((i) => <li key={i.name}><Chip check selected={sel.includes(i.name)} onClick={() => toggle(i.name)}>{i.name}</Chip></li>)}
          {canAdd && <li><button onClick={addCustom} className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-dashed border-outline px-4 text-[13px] font-bold text-brand"><Plus className="size-4" aria-hidden />Add &ldquo;{q.trim()}&rdquo;</button></li>}
          {visible.length === 0 && !canAdd && <li className="text-xs text-ink-2">No items found.</li>}
        </ul>
      </main>
      <ScreenFooter>
        <Button size="lg" full onClick={() => save(false)}>Save My Fridge</Button>
        <button onClick={() => save(true)} className="text-[13px] font-bold">Skip for Now</button>
      </ScreenFooter>
    </Screen>
  );
}
