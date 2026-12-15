"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Home, Refrigerator, UsersRound } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Badge } from "@/components/shared/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { seedRoutines } from "@/features/activity/seed";
import { seedBabyRoutines } from "@/features/activity/baby-routines";
import { useOnboarding } from "../context";

export function DoneStep() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Writes the wizard answers to Supabase (once): household size, rooms, children, manually picked inventory. */
  async function finish() {
    const hh = state.household;
    if (!hh) { router.replace("/setup"); return; }
    if (state.saved) { router.push("/home"); return; }
    setBusy(true); setError(null);
    const supabase = createClient();
    try {
      const run = async (p: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await p; if (error) throw new Error(error.message); };
      await run(supabase.from("households").update({ household_size: state.size }).eq("id", hh.id));
      let createdRooms: { id: string; name: string; category: string | null }[] = [];
      if (state.areas.length) {
        const { data, error } = await supabase.from("rooms").insert(state.areas.map((name) => ({ household_id: hh.id, name, category: name }))).select("id, name, category");
        if (error) throw new Error(error.message);
        createdRooms = data ?? [];
      }
      if (state.kids.length) await run(supabase.from("household_members").insert(state.kids.map((k) => ({
        household_id: hh.id, display_name: k.name.trim(), relationship: "Child", role: "child" as const,
        birth_date: k.dob || null, gender: k.gender || null, school_status: k.school || null, school_notes: k.schedule || null,
      }))));
      if (state.inventory.mode === "manual" && state.inventory.manual.length) await run(supabase.from("inventory_items").insert(state.inventory.manual.map((name) => ({ household_id: hh.id, name, quantity: 1 }))));
      // Babies (under 12 months) get an age-matched routine in the Kids Room (created if the family skipped that area). Non-fatal.
      for (const k of state.kids) { try { await seedBabyRoutines(supabase, hh.id, { name: k.name, birthDate: k.dob || null }); } catch { /* ignore */ } }
      // Suggested routine per room. Non-fatal: the Activity screen offers to load it again if this fails.
      try { await seedRoutines(supabase, hh.id, createdRooms); } catch { /* ignore */ }
      update({ saved: true });
      router.push("/home");
    } catch {
      setError("Couldn't save your setup. Please try again.");
      setBusy(false);
    }
  }
  const kids = state.kids.length;
  const members = `${state.size ?? 1} ${state.size === 1 ? "member" : "members"}`;
  const inv = state.inventory;
  const invText = inv.mode === "manual" ? `${inv.manual.length} items added` : inv.mode === "receipt" ? "Receipt scanning coming soon" : "Add items later";
  return (
    <Screen>
      <FlowTopBar done />
      <main className="flex flex-col items-center px-4 pt-14 text-center">
        <span className="flex size-32 items-center justify-center rounded-full bg-mint/30"><span className="flex size-24 items-center justify-center rounded-full bg-mint/60"><span className="flex size-16 items-center justify-center rounded-full bg-brand text-white"><Check className="size-8" strokeWidth={3} aria-hidden /></span></span></span>
        <h2 className="mt-5 text-xl font-bold tracking-[-0.5px]">Your home is ready!</h2>
        <p className="mt-2 text-sm text-ink-2">Homify is ready to help you create a happier, more organized home.</p>
        <div className="mt-6 grid w-full grid-cols-2 gap-3 text-left">
          <section className="col-span-2 flex items-center gap-3 rounded-lg bg-card p-3.5 shadow-card">
            <span className="inline-flex size-10 items-center justify-center rounded-md bg-mint/50 text-brand"><UsersRound className="size-5" aria-hidden /></span>
            <div className="flex-1"><p className="text-[11px] text-ink-2">Family profile</p><p className="text-sm font-bold">{members}, {kids} {kids === 1 ? "child" : "children"}</p></div>
            <Badge tone="mint">Ready</Badge>
          </section>
          <section className="flex min-h-28 flex-col justify-between rounded-lg bg-card p-3.5 shadow-card"><span className="inline-flex size-9 items-center justify-center rounded-md bg-lavender text-magenta"><Home className="size-[18px] fill-current" aria-hidden /></span><div><p className="text-[11px] text-ink-2">Home setup summary</p><p className="text-[13px] font-bold">{state.areas.length} areas organized</p></div></section>
          <section className="flex min-h-28 flex-col justify-between rounded-lg bg-card p-3.5 shadow-card"><span className="inline-flex size-9 items-center justify-center rounded-md bg-peach/60 text-peach-strong"><Refrigerator className="size-[18px]" aria-hidden /></span><div><p className="text-[11px] text-ink-2">Inventory summary</p><p className="text-[13px] font-bold">{invText}</p></div></section>
        </div>
      </main>
      <ScreenFooter>
        <p className="text-xs text-ink-2">Less chaos, more harmony at home.</p>
        {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}
        <Button size="lg" full disabled={busy} onClick={finish}>{busy ? "Saving…" : <>Go to My Homify <ArrowRight className="size-5" aria-hidden /></>}</Button>
      </ScreenFooter>
    </Screen>
  );
}
