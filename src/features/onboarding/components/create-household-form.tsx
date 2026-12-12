"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Info } from "lucide-react";
import { ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { NAME_SUGGESTIONS } from "../data";
import { createClient } from "@/lib/supabase/client";
import { useOnboarding } from "../context";

export function CreateHouseholdForm() {
  const router = useRouter();
  const { update } = useOnboarding();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const valid = name.trim().length >= 2;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true); setError(null);
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { router.replace("/login"); return; }
    // The database issues the invite code and adds the creator as owner (trigger).
    const { data, error } = await supabase.from("households").insert({ name: name.trim(), owner_id: auth.user.id }).select("id, name, invite_code").single();
    if (error || !data) { setError("Couldn't create your household. Please try again."); setBusy(false); return; }
    update({ household: { id: data.id, name: data.name, code: data.invite_code, mode: "created" }, saved: false });
    router.push("/setup/invite");
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col">
      <div className="px-4 pt-8 text-center">
        <h2 className="text-xl font-bold tracking-[-0.5px]">Name your household</h2>
        <p className="mt-2 text-sm text-ink-2">Give your home a name so family members know where they&apos;re joining.</p>
      </div>
      <div className="mt-6 flex flex-col gap-4 px-4">
        <TextField label="Household Name" placeholder="e.g., Keluarga Pratama or The Pratama Home" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className="[&_input]:rounded-xl [&_input]:bg-white" />
        <ul className="flex flex-wrap gap-2">
          {NAME_SUGGESTIONS.map((s) => (
            <li key={s}><button type="button" onClick={() => setName(s)} className="rounded-full border border-outline/60 bg-white px-4 py-2 text-xs font-semibold">{s}</button></li>
          ))}
        </ul>
        <p className="flex items-start gap-2 text-xs text-ink-2"><Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />You&apos;ll get an invite code to share with your family after this step.</p>
      </div>
      <ScreenFooter>
        {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}
        <Button type="submit" size="lg" full disabled={!valid || busy}>{busy ? "Creating…" : "Create Household"}</Button>
        <p className="text-xs text-ink-2">Already have a code? <Link href="/setup/join" className="font-bold text-brand">Join a household</Link></p>
      </ScreenFooter>
    </form>
  );
}
