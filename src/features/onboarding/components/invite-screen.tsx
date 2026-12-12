"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Info, Share2 } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { LogoPill } from "@/components/shared/logo-pill";
import { Button } from "@/components/ui/button";
import { useOnboarding } from "../context";
import Link from "next/link";

export function InviteScreen() {
  const router = useRouter();
  const { state } = useOnboarding();
  const hh = state.household;
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (!hh) router.replace("/setup/create"); }, [hh, router]);
  if (!hh) return <Screen />;

  async function copy() {
    try { await navigator.clipboard.writeText(hh!.code); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard unavailable */ }
  }
  async function share() {
    const text = `Join ${hh!.name} on Homify with code ${hh!.code}`;
    if (navigator.share) { try { await navigator.share({ title: "Homify invite", text }); } catch { /* cancelled */ } } else { await navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); }
  }

  return (
    <Screen>
      <FlowTopBar title="Household Invite" green />
      <div className="px-4 pt-6"><LogoPill /></div>
      <div className="mt-8 px-4 text-center">
        <h2 className="text-xl font-bold tracking-[-0.5px]">Your household is ready!</h2>
        <p className="mt-2 text-sm text-ink-2">Share this 6-character code with your family members so they can join <b className="text-ink">{hh.name}</b>.</p>
      </div>
      <section className="mx-4 mt-8 flex flex-col items-center gap-4 rounded-lg bg-lavender p-4">
        <p className="text-[11px] font-semibold tracking-[0.55px] text-ink-2 uppercase">Invite code</p>
        <p aria-label={`Invite code ${hh.code.split("").join(" ")}`} className="rounded-md bg-white px-8 py-3 text-[22px] font-bold tracking-[0.5em] indent-[0.5em]">{hh.code}</p>
        <div className="grid w-full grid-cols-2 gap-3">
          <button onClick={copy} className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-outline/60 bg-white text-[13px] font-bold">{copied ? <Check className="size-4 text-brand" /> : <Copy className="size-4" />}{copied ? "Copied" : "Copy Code"}</button>
          <button onClick={share} className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-mint/60 text-[13px] font-bold text-on-mint"><Share2 className="size-4" />Share Link</button>
        </div>
      </section>
      <p className="mt-4 flex items-start gap-2 px-4 text-xs text-ink-2"><Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />Anyone with this code can request to join your household.</p>
      <ScreenFooter>
        <Button href="/onboarding/size" size="lg" full>Continue to Setup</Button>
        <Link href="/onboarding/size" className="text-[13px] font-bold">I&apos;ll invite them later</Link>
      </ScreenFooter>
    </Screen>
  );
}
