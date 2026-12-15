"use client";

import { useState } from "react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { Member, Room } from "../types";

export type AssigneeFilter = "all" | "none" | string;

const chip = (on: boolean) => cn("h-9 rounded-full px-4 text-[13px] font-semibold transition", on ? "bg-brand-accent text-on-accent" : "bg-tint text-ink-2");

/** Filter the Activity list by room and by who it is assigned to. */
export function FilterSheet({ rooms, members, roomId, who, onApply, onClose, canAddRoom, onAddRoom }: { canAddRoom?: boolean; onAddRoom?: () => void; rooms: Room[]; members: Member[]; roomId: string | null; who: AssigneeFilter; onApply: (roomId: string | null, who: AssigneeFilter) => void; onClose: () => void }) {
  return <FilterBody canAddRoom={canAddRoom} onAddRoom={onAddRoom} rooms={rooms} members={members} roomId={roomId} who={who} onApply={onApply} onClose={onClose} />;
}

function FilterBody({ rooms, members, roomId, who, onApply, onClose, canAddRoom, onAddRoom }: { canAddRoom?: boolean; onAddRoom?: () => void; rooms: Room[]; members: Member[]; roomId: string | null; who: AssigneeFilter; onApply: (roomId: string | null, who: AssigneeFilter) => void; onClose: () => void }) {
  const [r, setR] = useState<string | null>(roomId);
  const [w, setW] = useState<AssigneeFilter>(who);
  return (
    <BottomSheet title="Filter Aktivitas" onClose={onClose}>
      <SheetBody>
        <p className="text-[13px] font-bold">Ruangan</p>
        <div role="radiogroup" aria-label="Ruangan" className="mt-2 flex flex-wrap gap-2">
          <button role="radio" aria-checked={r === null} onClick={() => setR(null)} className={chip(r === null)}>Semua ruangan</button>
          {rooms.map((x) => <button key={x.id} role="radio" aria-checked={r === x.id} onClick={() => setR(x.id)} className={chip(r === x.id)}>{x.name}</button>)}
          {canAddRoom && <button onClick={() => { onClose(); onAddRoom?.(); }} className="h-9 rounded-full bg-tint px-4 text-[13px] font-bold text-brand">+ Ruangan</button>}
        </div>
        <p className="mt-5 text-[13px] font-bold">Ditugaskan ke</p>
        <div role="radiogroup" aria-label="Ditugaskan ke" className="mt-2 flex flex-wrap gap-2">
          <button role="radio" aria-checked={w === "all"} onClick={() => setW("all")} className={chip(w === "all")}>Semua</button>
          {members.map((m) => <button key={m.id} role="radio" aria-checked={w === m.id} onClick={() => setW(m.id)} className={chip(w === m.id)}>{m.name}</button>)}
          <button role="radio" aria-checked={w === "none"} onClick={() => setW("none")} className={chip(w === "none")}>Belum ditugaskan</button>
        </div>
      </SheetBody>
      <SheetFooter>
        <div className="flex gap-3">
          <Button variant="tonal" size="lg" full onClick={() => { setR(null); setW("all"); }}>Atur ulang</Button>
          <Button size="lg" full onClick={() => { onApply(r, w); onClose(); }}>Terapkan</Button>
        </div>
      </SheetFooter>
    </BottomSheet>
  );
}
