"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { useOnboarding } from "../context";

const LEN = 6;

export function JoinHouseholdForm() {
  const router = useRouter();
  const { update } = useOnboarding();
  const [chars, setChars] = useState<string[]>(Array(LEN).fill(""));
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const complete = chars.every(Boolean);

  const clean = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, "");
  function setAt(i: number, v: string) {
    const c = clean(v);
    if (!c) return;
    setChars((p) => { const n = [...p]; c.slice(0, LEN - i).split("").forEach((ch, k) => (n[i + k] = ch)); return n; });
    refs.current[Math.min(i + c.length, LEN - 1)]?.focus();
  }
  function onKey(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace") {
      e.preventDefault();
      setChars((p) => { const n = [...p]; if (n[i]) n[i] = ""; else if (i > 0) n[i - 1] = ""; return n; });
      if (!chars[i] && i > 0) refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowLeft") refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight") refs.current[i + 1]?.focus();
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete) return;
    // MOCK: any 6-character code is accepted and joins the Figma sample household. Real validation = backend (Phase 7).
    update({ household: { name: "Pratama Home", code: chars.join(""), mode: "joined" } });
    router.push("/setup/joined");
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col">
      <div className="px-4 pt-8 text-center">
        <h2 className="text-xl font-bold tracking-[-0.5px]">Enter your invite code</h2>
        <p className="mt-2 text-sm text-ink-2">Ask a family member for the 6-character code they received.</p>
      </div>
      <div className="mt-6 px-4">
        <div role="group" aria-label="Invite code" className="flex justify-between gap-2">
          {chars.map((c, i) => (
            <input key={i} ref={(el) => { refs.current[i] = el; }} value={c} inputMode="text" autoCapitalize="characters" autoComplete="off" aria-label={`Character ${i + 1}`}
              onChange={(e) => setAt(i, e.target.value)} onKeyDown={(e) => onKey(i, e)} onFocus={(e) => e.target.select()}
              className="size-12 rounded-md border border-outline/60 bg-white text-center text-lg font-bold uppercase focus-visible:outline-2 focus-visible:outline-brand" />
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] text-ink-3">Code is case-insensitive • Example: H7K9P2</p>
      </div>
      <ScreenFooter>
        <Button type="submit" size="lg" full disabled={!complete}>Join Household</Button>
        <p className="text-xs text-ink-2">Don&apos;t have a code? <Link href="/setup/create" className="font-bold text-brand">Create a household</Link></p>
      </ScreenFooter>
    </form>
  );
}
