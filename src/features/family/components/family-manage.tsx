"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut, PenLine, RefreshCw, ShieldCheck, Trash2, UserCog, UserX, type LucideIcon } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { createClient } from "@/lib/supabase/client";
import { initialOf, type Member, type Role } from "@/features/activity/types";
import { WidgetRow } from "./widget-row";
import { PushToggle, removePushOnThisDevice } from "./push-toggle";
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
          {list.length === 0 && <li className="py-6 text-center text-sm text-ink-2">No other members yet. Use “Add Member” or share the invite code.</li>}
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
  const [sheet, setSheet] = useState<null | "members" | "regen" | "leave" | "logout" | "delfam" | "delacc">(null);
  const [confirmName, setConfirmName] = useState("");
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

  async function logout() {
    setBusy(true);
    await removePushOnThisDevice();
    await createClient().auth.signOut();
    router.replace("/welcome"); router.refresh();
  }
  async function deleteFamily() {
    setBusy(true); setError(null);
    const { error } = await createClient().from("households").delete().eq("id", householdId);
    if (error) { setError("Couldn't delete the family. Please try again."); setBusy(false); return; }
    router.replace("/setup"); router.refresh();
  }
  async function deleteAccount() {
    setBusy(true); setError(null);
    const supabase = createClient();
    const { error } = await supabase.rpc("delete_my_account");
    if (error) {
      setError(error.message.includes("owner_has_members") ? "You own a family that still has other members. Delete the family first (or ask them to leave)." : "Couldn't delete your account. Please try again.");
      setBusy(false); return;
    }
    await supabase.auth.signOut();
    router.replace("/welcome"); router.refresh();
  }
  const open = (s: "logout" | "delfam" | "delacc") => { setError(null); setConfirmName(""); setSheet(s); };

  return (
    <section aria-labelledby="fam-settings" className="rounded-lg bg-card px-4 pt-4 pb-1 shadow-card">
      <h2 id="fam-settings" className="text-[15px] font-bold">Family Settings</h2>
      <ul className="mt-1 divide-y divide-outline/20">
        {isOwner && <li><RenameFamily householdId={householdId} name={name} className="flex w-full items-center gap-3 py-3.5 text-left text-sm font-medium"><PenLine className="size-5" aria-hidden /><span className="flex-1">Edit Family Name</span><ChevronRight className="size-4 text-ink-3" aria-hidden /></RenameFamily></li>}
        {canManage && <Row icon={UserCog} label="Manage Family Members & Roles" onClick={() => setSheet("members")} />}
        {isOwner && <Row icon={RefreshCw} label="Regenerate Invitation Code" onClick={() => { setError(null); setSheet("regen"); }} />}
        {!isOwner && <Row icon={LogOut} label="Leave Family" danger onClick={() => { setError(null); setSheet("leave"); }} />}
        {isOwner && <li className="flex items-center gap-3 py-3.5 text-xs text-ink-2"><ShieldCheck className="size-5" aria-hidden />You are the family admin and can&apos;t leave.</li>}
        <PushToggle />
        <WidgetRow />
        <Row icon={LogOut} label="Log out" onClick={() => open("logout")} />
        {isOwner && <Row icon={Trash2} label="Delete Family" danger onClick={() => open("delfam")} />}
        <Row icon={UserX} label="Delete My Account" danger onClick={() => open("delacc")} />
      </ul>
      {sheet === "members" && <ManageMembers members={members} onClose={() => setSheet(null)} />}
      {sheet === "regen" && (
        <BottomSheet title="Regenerate code?" onClose={() => setSheet(null)}>
          <SheetBody><p className="text-sm text-ink-2">The current invitation code stops working immediately. People already in the family are not affected.</p>{error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}</SheetBody>
          <SheetFooter><div className="flex gap-3"><Button variant="tonal" size="lg" full onClick={() => setSheet(null)}>Cancel</Button><Button size="lg" full disabled={busy} onClick={regenerate}>{busy ? "Creating…" : "Regenerate"}</Button></div></SheetFooter>
        </BottomSheet>
      )}
      {sheet === "logout" && (
        <BottomSheet title="Log out?" onClose={() => setSheet(null)}>
          <SheetBody><p className="text-sm text-ink-2">You can sign back in any time with your email and password.</p></SheetBody>
          <SheetFooter><div className="flex gap-3"><Button variant="tonal" size="lg" full onClick={() => setSheet(null)}>Cancel</Button><Button size="lg" full disabled={busy} onClick={logout}>{busy ? "Logging out…" : "Log out"}</Button></div></SheetFooter>
        </BottomSheet>
      )}
      {sheet === "delfam" && (
        <BottomSheet title="Delete family?" onClose={() => setSheet(null)}>
          <SheetBody>
            <p className="text-sm text-ink-2">This permanently deletes {name} for everyone: routines, stars, inventory, meal plans and the library. Members keep their accounts but lose access. This can&apos;t be undone.</p>
            <label htmlFor="del-fam" className="mt-4 block text-[13px] font-bold">Type “{name}” to confirm</label>
            <input id="del-fam" value={confirmName} onChange={(e) => setConfirmName(e.target.value)} autoComplete="off" className="mt-2 w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 focus-visible:ring-2 focus-visible:ring-brand" />
            {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
          </SheetBody>
          <SheetFooter><div className="flex gap-3"><Button variant="tonal" size="lg" full onClick={() => setSheet(null)}>Cancel</Button><Button variant="warning" size="lg" full disabled={busy || confirmName.trim() !== name.trim()} onClick={deleteFamily}>{busy ? "Deleting…" : "Delete Family"}</Button></div></SheetFooter>
        </BottomSheet>
      )}
      {sheet === "delacc" && (
        <BottomSheet title="Delete your account?" onClose={() => setSheet(null)}>
          <SheetBody>
            <p className="text-sm text-ink-2">Your account, your name and your login are permanently removed. {isOwner ? "Your family is deleted too if no other member has a login; otherwise delete the family first." : "Items you added to the family stay for everyone else."} This can&apos;t be undone.</p>
            <label htmlFor="del-acc" className="mt-4 block text-[13px] font-bold">Type DELETE to confirm</label>
            <input id="del-acc" value={confirmName} onChange={(e) => setConfirmName(e.target.value)} autoComplete="off" className="mt-2 w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 focus-visible:ring-2 focus-visible:ring-brand" />
            {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
          </SheetBody>
          <SheetFooter><div className="flex gap-3"><Button variant="tonal" size="lg" full onClick={() => setSheet(null)}>Cancel</Button><Button variant="warning" size="lg" full disabled={busy || confirmName.trim() !== "DELETE"} onClick={deleteAccount}>{busy ? "Deleting…" : "Delete Account"}</Button></div></SheetFooter>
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
