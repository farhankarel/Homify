"use client";

import { useRouter } from "next/navigation";
import { Home, User, Users, UsersRound } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { HOUSEHOLD_SIZES } from "../data";
import { TOTAL_STEPS, useOnboarding } from "../context";

const icons = [User, User, Users, UsersRound, UsersRound, Home];

export function SizeStep() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  return (
    <Screen>
      <FlowTopBar step={1} total={TOTAL_STEPS} />
      <main className="px-4 pt-6">
        <h2 className="text-xl font-bold tracking-[-0.5px]">How many people live in your home?</h2>
        <p className="mt-1 text-[13px] text-ink-2">Let&apos;s get to know your household.</p>
        <div role="radiogroup" aria-label="Household size" className="mt-5 grid grid-cols-2 gap-3">
          {HOUSEHOLD_SIZES.map((s, i) => {
            const Icon = icons[i]; const on = state.size === s.n;
            return (
              <button key={s.n} role="radio" aria-checked={on} onClick={() => update({ size: s.n })}
                className={cn("flex items-center gap-3 rounded-lg border p-3.5 text-left shadow-card transition", on ? "border-on-lavender bg-lavender/70" : "border-transparent bg-card")}>
                <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full", on ? "bg-lavender text-on-lavender" : "bg-sunken text-ink-2")}><Icon className="size-4" aria-hidden /></span>
                <span><span className="block text-[15px] font-bold">{s.label}</span><span className="block text-[11px] text-ink-2">{s.sub}</span></span>
              </button>
            );
          })}
        </div>
      </main>
      <ScreenFooter><Button size="lg" full disabled={!state.size} onClick={() => router.push("/onboarding/kids")}>Next</Button></ScreenFooter>
    </Screen>
  );
}
