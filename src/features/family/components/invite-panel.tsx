"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Link2, MessageCircle, RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useCopy } from "@/lib/use-copy";
import { useOrigin } from "@/lib/use-origin";
import { inviteMessage, joinLink, whatsappUrl } from "../roles";

/** Invite code, copy/share actions (Figma "Invite Family Member"). Owner can issue a new code. */
export function InvitePanel({ householdId, name, code, isOwner }: { householdId: string; name: string; code: string; isOwner: boolean }) {
  const router = useRouter();
  const origin = useOrigin();
  const { copied, copy } = useCopy();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const link = origin ? joinLink(origin, code) : "";

  async function regenerate() {
    setBusy(true); setError(null);
    const { error } = await createClient().rpc("regenerate_invite_code", { hid: householdId });
    setBusy(false);
    if (error) { setError("Couldn't create a new code. Please try again."); return; }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-lg bg-card p-4 shadow-card">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold tracking-[0.55px] text-ink-2 uppercase">Family invitation code</p>
          <span className="rounded-full bg-peach px-2.5 py-0.5 text-[11px] font-bold text-on-peach">Active</span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-canvas-alt p-3 ring-1 ring-outline/30">
          <p className="pl-1 font-mono text-2xl font-extrabold tracking-[0.2em] text-brand" aria-label={`Invitation code ${code.split("").join(" ")}`}>{code}</p>
          <Button size="md" onClick={() => copy("code", code)}>{copied === "code" ? <><Check className="size-4" aria-hidden />Copied</> : <><Copy className="size-4" aria-hidden />Copy Code</>}</Button>
        </div>
        <p className="mt-4 text-[11px] text-ink-2">Invitation Link</p>
        <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-canvas-alt p-2 pl-3 ring-1 ring-outline/30">
          <p className="min-w-0 flex-1 truncate text-xs text-ink-2">{link || "…"}</p>
          <Button size="sm" variant="tint" disabled={!link} onClick={() => copy("link", link)}>{copied === "link" ? <><Check className="size-3.5" aria-hidden />Copied</> : <><Link2 className="size-3.5" aria-hidden />Copy Link</>}</Button>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card">
        <h2 className="flex items-center gap-2 text-[15px] font-bold"><span className="inline-flex size-8 items-center justify-center rounded-md bg-mint/50 text-brand"><MessageCircle className="size-[18px]" aria-hidden /></span>Share via WhatsApp</h2>
        <p className="rounded-md bg-periwinkle/40 p-3 text-[13px] leading-5">{inviteMessage(code)}</p>
        <a href={whatsappUrl(code)} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand text-sm font-semibold text-white shadow-float"><Send className="size-4" aria-hidden />Share via WhatsApp</a>
      </section>

      {isOwner && (
        <div className="flex flex-col items-center gap-1">
          <button disabled={busy} onClick={regenerate} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand disabled:opacity-50"><RefreshCw className="size-3.5" aria-hidden />{busy ? "Creating…" : "Regenerate Code"}</button>
          <p className="text-[11px] text-ink-3">The current code for {name} stops working right away.</p>
          {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}
        </div>
      )}
    </div>
  );
}

/** Compact invite card for the Family screen (copy code / copy link / WhatsApp). */
export function InviteCompact({ code }: { code: string }) {
  const origin = useOrigin();
  const { copied, copy } = useCopy();
  const link = origin ? joinLink(origin, code) : "";
  return (
    <section aria-labelledby="invite-h" className="rounded-lg bg-card p-4 shadow-card">
      <h2 id="invite-h" className="text-[15px] font-bold">Invite Family Member</h2>
      <p className="text-xs text-ink-2">Share this code to add someone to your home</p>
      <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-canvas-alt p-3 ring-1 ring-outline/30">
        <div><p className="text-[10px] text-ink-2">Invitation Code</p><p className="font-mono text-xl font-extrabold tracking-[0.15em]">{code}</p></div>
        <Button size="sm" variant="elevated" onClick={() => copy("code", code)}>{copied === "code" ? <><Check className="size-3.5" aria-hidden />Copied</> : <><Copy className="size-3.5" aria-hidden />Copy Code</>}</Button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="tint" disabled={!link} onClick={() => copy("link", link)}>{copied === "link" ? <><Check className="size-4" aria-hidden />Copied</> : <><Link2 className="size-4" aria-hidden />Copy Link</>}</Button>
        <a href={whatsappUrl(code)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[13px] font-bold text-white shadow-float"><Send className="size-4" aria-hidden />Share via WhatsApp</a>
      </div>
    </section>
  );
}
