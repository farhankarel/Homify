"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

/** Edit a member's display name (owner/adults only; the family admin's own name comes from their account). */
export function EditProfile({ memberId, name }: { memberId: string; name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save() {
    setBusy(true); setError(null);
    const { error } = await createClient().from("household_members").update({ display_name: value.trim() }).eq("id", memberId);
    setBusy(false);
    if (error) { setError("Couldn't save the profile. Please try again."); return; }
    setOpen(false); router.refresh();
  }
  return (
    <>
      <button onClick={() => { setValue(name); setError(null); setOpen(true); }} className="h-10 rounded-full bg-mint/60 px-4 text-xs font-bold text-on-mint">Edit Profile</button>
      {open && (
        <BottomSheet title="Edit Profile" onClose={() => setOpen(false)}>
          <SheetBody>
            <label htmlFor="mem-name" className="text-[13px] font-bold">Name</label>
            <input id="mem-name" value={value} maxLength={40} onChange={(e) => setValue(e.target.value)} className="mt-2 w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 focus-visible:ring-2 focus-visible:ring-brand" />
            {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
          </SheetBody>
          <SheetFooter><Button size="lg" full disabled={busy || !value.trim()} onClick={save}>{busy ? "Saving…" : "Save"}</Button></SheetFooter>
        </BottomSheet>
      )}
    </>
  );
}
