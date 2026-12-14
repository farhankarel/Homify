"use client";

import { useState } from "react";
import { Check, UserPlus } from "lucide-react";
import { BottomSheet, SheetBody } from "@/components/ui/bottom-sheet";
import { Avatar } from "@/components/shared/avatar";
import { cn } from "@/lib/utils/cn";
import { AddMemberSheet } from "@/features/family/components/add-member";
import { initialOf, type Member } from "../types";

/** "Tugaskan ke" popup shared by Home and Activity: pick a member (or nobody) or add a new one, like the Family screen. */
export function AssignSheet({ householdId, members, currentId, canManage, busy, onPick, onClose }: {
  householdId: string; members: Member[]; currentId: string | null; canManage: boolean; busy: boolean; onPick: (memberId: string | null) => void; onClose: () => void;
}) {
  const [adding, setAdding] = useState(false);
  return (
    <>
      <BottomSheet title="Tugaskan ke" onClose={onClose}>
        <SheetBody>
          <ul className="flex flex-col gap-2">
            {[{ id: null, name: "Belum ditugaskan" } as { id: string | null; name: string }, ...members].map((m) => {
              const on = currentId === m.id;
              return (
                <li key={m.id ?? "none"}>
                  <button disabled={busy} onClick={() => onPick(m.id)} className={cn("flex w-full items-center gap-3 rounded-lg border p-3 text-left", on ? "border-brand bg-mint/30" : "border-outline/40 bg-canvas-alt")}>
                    <Avatar size="md" initials={m.id ? initialOf(m.name) : "–"} />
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
      </BottomSheet>
      {adding && <AddMemberSheet householdId={householdId} onClose={() => setAdding(false)} />}
    </>
  );
}
