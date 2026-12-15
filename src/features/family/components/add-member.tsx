"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-picker";
import { GENDERS, SCHOOLS } from "@/features/onboarding/data";
import { seedBabyRoutines } from "@/features/activity/baby-routines";
import { createClient } from "@/lib/supabase/client";
import type { Role } from "@/features/activity/types";
import { ASSIGNABLE_ROLES, ROLE_LABEL } from "../roles";

const input = "w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 focus-visible:ring-2 focus-visible:ring-brand";

/**
 * Add a member who has no account (yet): a child, an adult without the app, or a helper. They get no login
 * (`user_id` null) but can be assigned routines and earn stars. Owner/adults only (RLS `members_insert`).
 */
export function AddMember({ householdId }: { householdId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-card py-3.5 text-sm font-bold text-brand shadow-card">
        <UserPlus className="size-4" aria-hidden />Add Member (no invite link needed)
      </button>
      {open && <AddMemberSheet householdId={householdId} onClose={() => setOpen(false)} />}
    </>
  );
}

/** The "Add Family Member" sheet on its own, so other screens (e.g. the assign popup) can open it. */
export function AddMemberSheet({ householdId, onClose, onAdded }: { householdId: string; onClose: () => void; onAdded?: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState<Exclude<Role, "owner">>("child");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [school, setSchool] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true); setError(null);
    const child = role === "child";
    const { error } = await createClient().from("household_members").insert({
      household_id: householdId, display_name: name.trim().slice(0, 40), role,
      ...(child ? { birth_date: dob || null, gender: gender || null, school_status: school || null, school_notes: notes.trim().slice(0, 300) || null } : {}),
    });
    if (error) { setBusy(false); setError("Couldn't add the member. Please try again."); return; }
    if (child && dob) { try { await seedBabyRoutines(createClient(), householdId, { name, birthDate: dob }); } catch { /* the member is saved; routines are optional */ } }
    setBusy(false);
    router.refresh(); onAdded?.(); onClose();
  }
  return (
    <>
      {(
        <BottomSheet title="Add Family Member" onClose={onClose}>
          <SheetBody>
            <label htmlFor="add-name" className="text-[13px] font-bold">Name</label>
            <input id="add-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className={`${input} mt-2`} />
            <label htmlFor="add-role" className="mt-4 block text-[13px] font-bold">Role</label>
            <select id="add-role" value={role} onChange={(e) => setRole(e.target.value as Exclude<Role, "owner">)} className={`${input} mt-2`}>
              {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
            </select>
            <p className="mt-1.5 text-[11px] text-ink-2">They don&apos;t need an account. You can assign activities to them and mark tasks done for them.</p>
            {role === "child" && (
              <>
                <p className="mt-4 text-[13px] font-bold">Date of Birth</p>
                <DateField label="Tanggal lahir" placeholder="Pilih tanggal lahir" fallbackView="2018-06-01" value={dob} onChange={setDob} className={`${input} mt-2`} />
                <label htmlFor="add-gender" className="mt-4 block text-[13px] font-bold">Gender (Optional)</label>
                <select id="add-gender" value={gender} onChange={(e) => setGender(e.target.value)} className={`${input} mt-2`}><option value="">Select</option>{GENDERS.map((g) => <option key={g}>{g}</option>)}</select>
                <label htmlFor="add-school" className="mt-4 block text-[13px] font-bold">School Status</label>
                <select id="add-school" value={school} onChange={(e) => setSchool(e.target.value)} className={`${input} mt-2`}><option value="">Select</option>{SCHOOLS.map((g) => <option key={g}>{g}</option>)}</select>
                <label htmlFor="add-notes" className="mt-4 block text-[13px] font-bold">School Schedule &amp; Extracurriculars (Optional)</label>
                <textarea id="add-notes" value={notes} maxLength={300} rows={3} onChange={(e) => setNotes(e.target.value)} className={`${input} mt-2 resize-none`} />
              </>
            )}
            {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
          </SheetBody>
          <SheetFooter><Button size="lg" full disabled={busy || !name.trim()} onClick={save}>{busy ? "Saving…" : "Add Member"}</Button></SheetFooter>
        </BottomSheet>
      )}
    </>
  );
}
