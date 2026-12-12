"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Leaf } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { IconWell } from "@/components/shared/icon-well";
import { createClient } from "@/lib/supabase/client";
import { useOnboarding } from "../context";

const tints = ["bg-peach text-ink", "bg-teal text-ink", "bg-periwinkle text-ink", "bg-mint text-ink"];
const initials = (n: string) => n.trim().slice(0, 2).replace(/^./, (c) => c.toUpperCase());

export function JoinedScreen() {
  const router = useRouter();
  const hh = useOnboarding().state.household;
  const [members, setMembers] = useState<{ id: string; name: string; me: boolean }[] | null>(null);

  useEffect(() => {
    if (!hh) { router.replace("/setup"); return; }
    const supabase = createClient();
    (async () => {
      const [{ data: auth }, { data }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("household_members").select("id, display_name, user_id").eq("household_id", hh.id).order("created_at"),
      ]);
      setMembers((data ?? []).map((m) => ({ id: m.id, name: m.display_name, me: m.user_id === auth.user?.id })));
    })();
  }, [hh, router]);

  if (!hh) return <Screen />;
  const shown = (members ?? []).slice(0, 4);
  return (
    <Screen>
      <FlowTopBar title="Household Joined" green />
      <div className="mt-16 flex flex-col items-center px-4 text-center">
        <span className="flex size-28 items-center justify-center rounded-full bg-mint/30"><span className="flex size-20 items-center justify-center rounded-full bg-mint/60"><Check className="size-9 text-brand" strokeWidth={3} aria-hidden /></span></span>
        <h2 className="mt-4 text-xl font-bold tracking-[-0.5px]">You&apos;re in!</h2>
        <p className="mt-2 text-sm text-ink-2">You have successfully joined {hh.name} as a family member.</p>
      </div>
      <section className="mx-4 mt-8 flex flex-col gap-4 rounded-lg bg-card p-4 shadow-card">
        <div className="flex items-center gap-3 border-b border-sunken pb-4">
          <IconWell tone="mint" size={44}><Leaf className="size-5 fill-current" /></IconWell>
          <div><p className="text-[11px] text-ink-2">Household</p><p className="text-[15px] font-bold">{hh.name}</p></div>
        </div>
        <div className="flex min-h-9 items-center justify-between">
          <span className="flex -space-x-2">{shown.map((m, i) => <span key={m.id} className={`inline-flex size-9 items-center justify-center rounded-full text-[10px] font-bold ring-2 ring-white ${m.me ? "bg-brand text-white" : tints[i % tints.length]}`}>{m.me ? "You" : initials(m.name)}</span>)}</span>
          <span className="text-xs font-semibold text-ink-2">{members ? `${members.length} family ${members.length === 1 ? "member" : "members"} connected` : "Loading…"}</span>
        </div>
      </section>
      <ScreenFooter>
        <Button href="/home" size="lg" full>Go to Home</Button>
        <Link href="/family" className="text-[13px] font-bold text-brand">View Household Profile</Link>
      </ScreenFooter>
    </Screen>
  );
}
