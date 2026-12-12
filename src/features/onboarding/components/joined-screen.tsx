"use client";

import Link from "next/link";
import { Check, Leaf } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { IconWell } from "@/components/shared/icon-well";
import { useOnboarding } from "../context";

const members = [
  { i: "Ib", c: "bg-peach text-ink" }, { i: "Ay", c: "bg-teal text-ink" }, { i: "Se", c: "bg-periwinkle text-ink" }, { i: "You", c: "bg-brand text-white" },
];

export function JoinedScreen() {
  const name = useOnboarding().state.household?.name ?? "Pratama Home";
  return (
    <Screen>
      <FlowTopBar title="Household Joined" green />
      <div className="mt-16 flex flex-col items-center px-4 text-center">
        <span className="flex size-28 items-center justify-center rounded-full bg-mint/30"><span className="flex size-20 items-center justify-center rounded-full bg-mint/60"><Check className="size-9 text-brand" strokeWidth={3} aria-hidden /></span></span>
        <h2 className="mt-4 text-xl font-bold tracking-[-0.5px]">You&apos;re in!</h2>
        <p className="mt-2 text-sm text-ink-2">You have successfully joined {name} as a family member.</p>
      </div>
      <section className="mx-4 mt-8 flex flex-col gap-4 rounded-lg bg-card p-4 shadow-card">
        <div className="flex items-center gap-3 border-b border-sunken pb-4">
          <IconWell tone="mint" size={44}><Leaf className="size-5 fill-current" /></IconWell>
          <div><p className="text-[11px] text-ink-2">Household</p><p className="text-[15px] font-bold">{name}</p></div>
        </div>
        {/* DEMO data: member list comes from the backend later. */}
        <div className="flex items-center justify-between">
          <span className="flex -space-x-2">{members.map((m) => <span key={m.i} className={`inline-flex size-9 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-white ${m.c}`}>{m.i}</span>)}</span>
          <span className="text-xs font-semibold text-ink-2">4 family members connected</span>
        </div>
      </section>
      <ScreenFooter>
        <Button href="/home" size="lg" full>Go to Home</Button>
        <Link href="/family" className="text-[13px] font-bold text-brand">View Household Profile</Link>
      </ScreenFooter>
    </Screen>
  );
}
