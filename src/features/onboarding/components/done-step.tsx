"use client";

import { ArrowRight, Check, Home, Refrigerator, UsersRound } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Badge } from "@/components/shared/badge";
import { Button } from "@/components/ui/button";
import { useOnboarding } from "../context";

export function DoneStep() {
  const { state } = useOnboarding();
  const kids = state.kids.length;
  const members = `${state.size ?? 1} ${state.size === 1 ? "member" : "members"}`;
  const inv = state.inventory;
  const invText = inv.mode === "receipt" ? `${inv.receipt.length} items from receipt` : inv.mode === "manual" ? `${inv.manual.length} items added` : "Add items later";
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
        <Button href="/home" size="lg" full>Go to My Homify <ArrowRight className="size-5" aria-hidden /></Button>
      </ScreenFooter>
    </Screen>
  );
}
