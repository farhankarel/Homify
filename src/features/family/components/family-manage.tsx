"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut, PenLine, RefreshCw, ShieldCheck, Trash2, UserCog, type LucideIcon } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { createClient } from "@/lib/supabase/client";
import { initialOf, type Member, type Role } from "@/features/activity/types";
import { ASSIGNABLE_ROLES, ROLE_LABEL } from "../roles";

const sheetInput = "w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 focus-visible:ring-2 focus-visible:ring-brand";

/** Button that opens the "rename family" sheet (owner only; RLS enforces it too). */
export function RenameFamily({ householdId, name, className, children }: { householdId: string; name: string; className?: string; children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save() {
    setBusy(true); setError(null);
    const { error } = await createClient().from("households").update({ name: value.trim() }).eq("id", householdId);
    setBusy(false);
    if (error) { setError("Couldn't rename the family. Please try again."); return; }
    setOpen(false); router.refresh();
  }
  return (
    <>
      <button className={className} onClick={() => { setValue(name); setError(null); setOpen(true); }}>{children}</button>
      {open && (
        <BottomSheet title="Edit Family Name" onClose={() => setOpen(false)}>
          <SheetBody>
            <label htmlFor="fam-name" className="text-[13px] font-bold">Family name</label>
            <input id="fam-name" value={value} maxLength={60} onChange={(e) => setValue(e.target.value)} className={`${sheetInput} mt-2`} />
            {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
          </SheetBody>
          <SheetFooter><Button size="lg" full disabled={busy || !value.trim()} onClick={save}>{busy ? "Saving…" : "Save"}</Button></SheetFooter>
        </BottomSheet>
      )}
    </>
  );
}

function ManageMembers({ members, onClose }: { members: Member[]; onClose: () => void }) {
  const router = useRouter();
  const [list, setList] = useState(members.filter((m) => m.role !== "owner"));
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function setRole(m: Member, role: Role) {
    setBusyId(m.id); setError(null);
    const { error } = await createClient().from("household_members").update({ role }).eq("id", m.id);
    setBusyId(null);
    if (error) { setError("Couldn't change the role. Please try again."); return; }
    setList((p) => p.map((x) => (x.id === m.id ? { ...x, role } : x))); router.refresh();
  }
  async function remove(m: Member) {
    setBusyId(m.id); setError(null);
    const { error } = await createClient().from("household_members").delete().eq("id", m.id);
    setBusyId(null); setConfirm(null);
    if (error) { setError("Couldn't remove the member. Please try again."); return; }
    setList((p) => p.filter((x) => x.id !== m.id)); router.refresh();
  }
  return (
    <BottomSheet title="Manage Family Members" onClose={onClose}>
      <SheetBody>
        <p className="mb-3 text-xs text-ink-2">Adults can manage routines and inventory. Children and helpers can only complete tasks assigned to them.</p>
        {error && <p role="alert" className="mb-2 text-xs font-semibold text-danger">{error}</p>}
        <ul className="flex flex-col gap-2.5">
          {list.map((m) => (
            <li key={m.id} className="rounded-lg bg-canvas-alt p-3">
              <div className="flex items-center gap-3">
                <Avatar size="md" initials={initialOf(m.name)} />
                <p className="min-w-0 flex-1 truncate text-sm font-bold">{m.name}</p>
                <select aria-label={`Role for ${m.name}`} value={m.role} disabled={busyId === m.id} onChange={(e) => setRole(m, e.target.value as Role)} className="rounded-full bg-card px-3 py-2 text-xs font-semibold shadow-card">
                  {ASSIGNABLE_ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                </select>
                <button aria-label={`Remove ${m.name}`} onClick={() => setConfirm(confirm === m.id ? null : m.id)} className="inline-flex size-9 items-center justify-center rounded-full text-danger"><Trash2 className="size-[18px]" aria-hidden /></button>
              </div>
              {confirm === m.id && (
                <div className="mt-2 flex items-center justify-end gap-3 text-xs font-bold">
                  <span className="mr-auto">Remove {m.name} from the family?</span>
                  <button disabled={busyId === m.id} onClick={() => remove(m)} className="text-danger">Remove</button><button onClick={() => setConfirm(null)}>Cancel</button>
                </div>
              )}
            </li>
          ))}
          {list.length === 0 && <li className="py-6 text-center text-sm text-ink-2">No other members yet. Share the invite code to add someone.</li>}
        </ul>
      </SheetBody>
    </BottomSheet>
  );
}

function Row({ icon: Icon, label, onClick, danger }: { icon: LucideIcon; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <li><button onClick={onClick} className={`flex w-full items-center gap-3 py-3.5 text-left text-sm font-medium ${danger ? "text-danger" : ""}`}>
      <Icon className="size-5" aria-hidden /><span className="flex-1">{label}</span><ChevronRight className="size-4 text-ink-3" aria-hidden />
    </button></li>
  );
}

/** Figma "Family Settings" list: rename, manage members, new invite code, leave. Each row only appears for roles allowed to use it. */
export function FamilySettings({ householdId, name, isOwner, canManage, members, myMemberId }: { householdId: string; name: string; isOwner: boolean; canManage: boolean; members: Member[]; myMemberId: string }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<null | "members" | "regen" | "leave">(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function regenerate() {
    setBusy(true); setError(null);
    const { error } = await createClient().rpc("regenerate_invite_code", { hid: householdId });
    setBusy(false);
    if (error) { setError("Couldn't create a new code. Please try again."); return; }
    setSheet(null); router.refresh();
  }
  async function leave() {
    setBusy(true); setError(null);
    const { error } = await createClient().from("household_members").delete().eq("id", myMemberId);
    if (error) { setError("Couldn't leave the family. Please try again."); setBusy(false); return; }
    router.push("/setup"); router.refresh();
  }

  return (
    <section aria-labelledby="fam-settings" className="rounded-lg bg-card px-4 pt-4 pb-1 shadow-card">
      <h2 id="fam-settings" className="text-[15px] font-bold">Family Settings</h2>
      <ul className="mt-1 divide-y divide-outline/20">
        {isOwner && <li><RenameFamily householdId={householdId} name={name} className="flex w-full items-center gap-3 py-3.5 text-left text-sm font-medium"><PenLine className="size-5" aria-hidden /><span className="flex-1">Edit Family Name</span><ChevronRight className="size-4 text-ink-3" aria-hidden /></RenameFamily></li>}
        {canManage && <Row icon={UserCog} label="Manage Family Members & Roles" onClick={() => setSheet("members")} />}
        {isOwner && <Row icon={RefreshCw} label="Regenerate Invitation Code" onClick={() => { setError(null); setSheet("regen"); }} />}
        {!isOwner && <Row icon={LogOut} label="Leave Family" danger onClick={() => { setError(null); setSheet("leave"); }} />}
        {isOwner && <li className="flex items-center gap-3 py-3.5 text-xs text-ink-2"><ShieldCheck className="size-5" aria-hidden />You are the family admin and can&apos;t leave.</li>}
      </ul>
      {sheet === "members" && <ManageMembers members={members} onClose={() => setSheet(null)} />}
      {sheet === "regen" && (
        <BottomSheet title="Regenerate code?" onClose={() => setSheet(null)}>
          <SheetBody><p className="text-sm text-ink-2">The current invitation code stops working immediately. People already in the family are not affected.</p>{error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}</SheetBody>
          <SheetFooter><div className="flex gap-3"><Button variant="tonal" size="lg" full onClick={() => setSheet(null)}>Cancel</Button><Button size="lg" full disabled={busy} onClick={regenerate}>{busy ? "Creating…" : "Regenerate"}</Button></div></SheetFooter>
        </BottomSheet>
      )}
      {sheet === "leave" && (
        <BottomSheet title="Leave family?" onClose={() => setSheet(null)}>
          <SheetBody><p className="text-sm text-ink-2">You will lose access to {name}&apos;s routines and inventory. You can rejoin later with an invite code.</p>{error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}</SheetBody>
          <SheetFooter><div className="flex gap-3"><Button variant="tonal" size="lg" full onClick={() => setSheet(null)}>Stay</Button><Button variant="warning" size="lg" full disabled={busy} onClick={leave}>{busy ? "Leaving…" : "Leave"}</Button></div></SheetFooter>
        </BottomSheet>
      )}
    </section>
  );
}
