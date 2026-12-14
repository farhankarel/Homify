"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-picker";
import { GENDERS, SCHOOLS } from "@/features/onboarding/data";
import { createClient } from "@/lib/supabase/client";

export type ChildData = { birthDate: string | null; gender: string | null; school: string | null; notes: string | null };
const input = "w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 focus-visible:ring-2 focus-visible:ring-brand";

/**
 * Edit a member: name, plus birth date / gender / school for a child. Your own name goes through `update_my_name`
 * (profile + every family you belong to); other members are updated directly (owner/adults only, enforced by RLS).
 */
export function EditProfile({ memberId, name, isMe, child }: { memberId: string; name: string; isMe: boolean; child?: ChildData }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(name);
  const [dob, setDob] = useState(child?.birthDate ?? "");
  const [gender, setGender] = useState(child?.gender ?? "");
  const [school, setSchool] = useState(child?.school ?? "");
  const [notes, setNotes] = useState(child?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true); setError(null);
    const supabase = createClient();
    const clean = value.trim().slice(0, 40);
    const fields = child ? { birth_date: dob || null, gender: gender || null, school_status: school || null, school_notes: notes.trim().slice(0, 300) || null } : {};
    const res = isMe ? await supabase.rpc("update_my_name", { p_name: clean }) : await supabase.from("household_members").update({ display_name: clean, ...fields }).eq("id", memberId);
    setBusy(false);
    if (res.error) { setError("Couldn't save the profile. Please try again."); return; }
    setOpen(false); router.refresh();
  }
  return (
    <>
      <button onClick={() => { setValue(name); setDob(child?.birthDate ?? ""); setGender(child?.gender ?? ""); setSchool(child?.school ?? ""); setNotes(child?.notes ?? ""); setError(null); setOpen(true); }} className="h-10 rounded-full bg-mint/60 px-4 text-xs font-bold text-on-mint">Edit Profile</button>
      {open && (
        <BottomSheet title={child ? "Edit Child Profile" : "Edit Profile"} onClose={() => setOpen(false)}>
          <SheetBody>
            <label htmlFor="mem-name" className="text-[13px] font-bold">Name</label>
            <input id="mem-name" value={value} maxLength={40} onChange={(e) => setValue(e.target.value)} className={`${input} mt-2`} />
            {isMe && <p className="mt-1.5 text-[11px] text-ink-2">This changes your name in every family you belong to.</p>}
            {child && (
              <>
                <p className="mt-4 text-[13px] font-bold">Date of Birth</p>
                <DateField label="Tanggal lahir" placeholder="Pilih tanggal lahir" fallbackView="2018-06-01" value={dob} onChange={setDob} className={`${input} mt-2`} />
                <label htmlFor="mem-gender" className="mt-4 block text-[13px] font-bold">Gender (Optional)</label>
                <select id="mem-gender" value={gender} onChange={(e) => setGender(e.target.value)} className={`${input} mt-2`}><option value="">Select</option>{GENDERS.map((g) => <option key={g}>{g}</option>)}</select>
                <label htmlFor="mem-school" className="mt-4 block text-[13px] font-bold">School Status</label>
                <select id="mem-school" value={school} onChange={(e) => setSchool(e.target.value)} className={`${input} mt-2`}><option value="">Select</option>{SCHOOLS.map((g) => <option key={g}>{g}</option>)}</select>
                <label htmlFor="mem-notes" className="mt-4 block text-[13px] font-bold">School Schedule &amp; Extracurriculars (Optional)</label>
                <textarea id="mem-notes" value={notes} maxLength={300} rows={3} onChange={(e) => setNotes(e.target.value)} className={`${input} mt-2 resize-none`} />
              </>
            )}
            {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
          </SheetBody>
          <SheetFooter><Button size="lg" full disabled={busy || !value.trim()} onClick={save}>{busy ? "Saving…" : "Save"}</Button></SheetFooter>
        </BottomSheet>
      )}
    </>
  );
}
