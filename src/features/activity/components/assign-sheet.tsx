"use client";

import { useState } from "react";
import { Check, UserPlus } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { AddMemberSheet } from "@/features/family/components/add-member";
import { initialOf, type Member } from "../types";

/** "Tugaskan ke" popup shared by Home and Activity: pick one or more members (none = unassigned) or add a new one, like the Family screen. */
export function AssignSheet({ householdId, members, currentIds, canManage, busy, onPick, onClose }: {
  householdId: string; members: Member[]; currentIds: string[]; canManage: boolean; busy: boolean; onPick: (memberIds: string[]) => void; onClose: () => void;
}) {
  const [adding, setAdding] = useState(false);
  const [ids, setIds] = useState(currentIds);
  const toggle = (id: string) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <>
      <BottomSheet title="Tugaskan ke" onClose={onClose}>
        <SheetBody>
          <p className="mb-3 text-[11px] text-ink-2">Bisa pilih lebih dari satu orang.</p>
          <ul className="flex flex-col gap-2">
            {members.map((m) => {
              const on = ids.includes(m.id);
              return (
                <li key={m.id}>
                  <button aria-pressed={on} disabled={busy} onClick={() => toggle(m.id)} className={cn("flex w-full items-center gap-3 rounded-lg border p-3 text-left", on ? "border-brand bg-mint/30" : "border-outline/40 bg-canvas-alt")}>
                    <Avatar size="md" initials={initialOf(m.name)} />
                    <span className="flex-1 text-sm font-semibold">{m.name}</span>
                    {on && <Check className="size-5 text-brand" aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
          {canManage && (
            <button onClick={() => setAdding(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-canvas-alt py-3.5 text-sm font-bold text-brand ring-1 ring-outline/30">
              <UserPlus className="size-4" aria-hidden />Add Member
            </button>
          )}
        </SheetBody>
        <SheetFooter>
          <div className="flex gap-3">
            <Button variant="tonal" size="lg" full disabled={busy || ids.length === 0} onClick={() => setIds([])}>Kosongkan</Button>
            <Button size="lg" full disabled={busy} onClick={() => onPick(ids)}>{busy ? "Menyimpan…" : "Simpan"}</Button>
          </div>
        </SheetFooter>
      </BottomSheet>
      {adding && <AddMemberSheet householdId={householdId} onClose={() => setAdding(false)} />}
    </>
  );
}
