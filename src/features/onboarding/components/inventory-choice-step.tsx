"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, ArrowRight, ChevronRight, ListChecks, ReceiptText, Zap } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { TOTAL_STEPS, useOnboarding } from "../context";

export function InventoryChoiceStep() {
  const router = useRouter();
  const { update, state } = useOnboarding();
  return (
    <Screen>
      <FlowTopBar step={4} total={TOTAL_STEPS} />
      <main className="px-4 pt-6">
        <div className="text-center">
          <h2 className="text-xl font-bold tracking-[-0.5px]">Let&apos;s set up your inventory!</h2>
          <p className="mt-1 text-[13px] text-ink-2">Track everything your household needs with Homify.</p>
        </div>
        <Link href="/onboarding/inventory/receipt" className="relative mt-6 block overflow-hidden rounded-lg bg-brand p-4 text-white shadow-soft">
          <span aria-hidden className="absolute -top-10 -right-10 size-36 rounded-full bg-white/10" />
          <span className="relative flex items-start justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-brand"><Zap className="size-3 fill-current" aria-hidden />Recommended</span>
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-white/20"><ArrowRight className="size-4" aria-hidden /></span>
          </span>
          <span className="relative mt-3 flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-white/20"><ReceiptText className="size-5" aria-hidden /></span>
            <span><span className="block text-[15px] font-bold">Upload Shopping Receipt</span><span className="mt-1 block text-xs text-white/90">Snap a photo, upload an image or PDF. AI extracts items automatically.</span></span>
          </span>
        </Link>
        <Link href="/onboarding/inventory/manual" className="mt-3 flex items-center gap-3 rounded-lg bg-card p-4 shadow-card">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-lavender text-on-lavender"><ListChecks className="size-5" aria-hidden /></span>
          <span className="flex-1"><span className="block text-[15px] font-bold">Select Inventory Manually</span><span className="block text-xs text-ink-2">Select which one is your inventory</span></span>
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-canvas"><ArrowRight className="size-4" aria-hidden /></span>
        </Link>
      </main>
      <ScreenFooter>
        <button onClick={() => { update({ inventory: { ...state.inventory, mode: "none" } }); router.push("/onboarding/done"); }} className="flex w-full items-center gap-3 rounded-lg bg-sunken p-4 text-left">
          <span className="inline-flex size-9 items-center justify-center rounded-md bg-white"><Archive className="size-4" aria-hidden /></span>
          <span className="flex-1"><span className="block text-[13px] font-bold">Start with Empty Inventory</span><span className="block text-[11px] text-ink-2">Skip setup for now and add items later.</span></span>
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </ScreenFooter>
    </Screen>
  );
}
