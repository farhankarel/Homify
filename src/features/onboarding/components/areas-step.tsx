"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Armchair, Baby, Bath, Bed, Car, Check, CookingPot, Plus, Shapes, UtensilsCrossed, WashingMachine, type LucideIcon } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { AREAS } from "../data";
import { TOTAL_STEPS, useOnboarding } from "../context";

const icons: Record<string, LucideIcon> = {
  Bedroom: Bed, "Living Room": Armchair, Kitchen: CookingPot, Bathroom: Bath, "Kids Room": Baby, "Dining Room": UtensilsCrossed,
  "Laundry Room": WashingMachine, "Storage Room": Archive, Garage: Car, Other: Shapes,
};

export function AreasStep() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [areas, setAreas] = useState(state.areas);
  const [custom, setCustom] = useState<string[]>(() => state.areas.filter((a) => !(AREAS as readonly string[]).includes(a)));
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const toggle = (a: string) => setAreas((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a]));
  function addCustom(e: React.FormEvent) {
    e.preventDefault();
    const v = draft.trim();
    if (v && ![...AREAS, ...custom].some((a) => a.toLowerCase() === v.toLowerCase())) { setCustom((c) => [...c, v]); setAreas((p) => [...p, v]); }
    setDraft(""); setAdding(false);
  }

  return (
    <Screen>
      <FlowTopBar step={3} total={TOTAL_STEPS} />
      <main className="px-4 pt-6">
        <h2 className="text-xl font-bold tracking-[-0.5px]">Which areas do you have in your home?</h2>
        <p className="mt-1 text-[13px] text-ink-2">Choose the spaces you&apos;d like Homify to help you organize.</p>
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {[...AREAS, ...custom].map((a) => {
            const Icon = icons[a] ?? Shapes; const on = areas.includes(a);
            return (
              <li key={a}>
                <button aria-pressed={on} onClick={() => toggle(a)} className={cn("flex h-[92px] w-full flex-col justify-between rounded-lg border-2 bg-card p-3 text-left shadow-card transition", on ? "border-brand" : "border-transparent")}>
                  <span className="flex w-full items-center justify-between">
                    <span className={cn("inline-flex size-8 items-center justify-center rounded-md", on ? "bg-mint/50 text-on-mint" : "bg-sunken text-ink-2")}><Icon className="size-[18px]" aria-hidden /></span>
                    <span className={cn("inline-flex size-5 items-center justify-center rounded-full", on ? "bg-brand text-white" : "bg-sunken")}>{on && <Check className="size-3.5" strokeWidth={3} aria-hidden />}</span>
                  </span>
                  <span className="text-[13px] font-bold">{a}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex justify-center">
          {adding ? (
            <form onSubmit={addCustom} className="flex w-full gap-2">
              <input autoFocus aria-label="Custom area name" maxLength={24} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Area name" className="flex-1 rounded-full border border-outline/60 bg-white px-4 text-sm" />
              <Button type="submit" size="md">Add</Button>
            </form>
          ) : (
            <button onClick={() => setAdding(true)} className="inline-flex h-10 items-center gap-2 rounded-full bg-sunken px-5 text-xs font-bold"><Plus className="size-4" aria-hidden />Add Custom Area</button>
          )}
        </div>
      </main>
      <ScreenFooter><Button size="lg" full disabled={areas.length === 0} onClick={() => { update({ areas }); router.push("/onboarding/inventory"); }}>Next</Button></ScreenFooter>
    </Screen>
  );
}
