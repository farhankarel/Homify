"use client";

import { useState } from "react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { Member, Room } from "../types";

export type Status = "all" | "todo" | "done";
type Props = { rooms: Room[]; members: Member[]; roomIds: string[]; who: string[]; status: Status; onApply: (roomIds: string[], who: string[], status: Status) => void; onClose: () => void; canAddRoom?: boolean; onAddRoom?: () => void };

const chip = (on: boolean) => cn("h-9 rounded-full px-4 text-[13px] font-semibold transition", on ? "bg-brand-accent text-on-accent" : "bg-tint text-ink-2");
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/** Filter the Activity list by room(s) and by who it is assigned to — multiple choices allowed; none selected = no filter ("Semua"). */
export function FilterSheet({ rooms, members, roomIds, who, status, onApply, onClose, canAddRoom, onAddRoom }: Props) {
  const [r, setR] = useState(roomIds);
  const [w, setW] = useState(who);
  const [st, setSt] = useState<Status>(status);
  return (
    <BottomSheet title="Filter Aktivitas" onClose={onClose}>
      <SheetBody>
        <p className="text-[13px] font-bold">Ruangan <span className="font-normal text-ink-3">(bisa pilih lebih dari satu)</span></p>
        <div role="group" aria-label="Ruangan" className="mt-2 flex flex-wrap gap-2">
          <button aria-pressed={r.length === 0} onClick={() => setR([])} className={chip(r.length === 0)}>Semua ruangan</button>
          {rooms.map((x) => <button key={x.id} aria-pressed={r.includes(x.id)} onClick={() => setR(toggle(r, x.id))} className={chip(r.includes(x.id))}>{x.name}</button>)}
          {canAddRoom && <button onClick={() => { onClose(); onAddRoom?.(); }} className="h-9 rounded-full bg-tint px-4 text-[13px] font-bold text-brand">+ Ruangan</button>}
        </div>
        <p className="mt-5 text-[13px] font-bold">Ditugaskan ke <span className="font-normal text-ink-3">(bisa pilih lebih dari satu)</span></p>
        <div role="group" aria-label="Ditugaskan ke" className="mt-2 flex flex-wrap gap-2">
          <button aria-pressed={w.length === 0} onClick={() => setW([])} className={chip(w.length === 0)}>Semua</button>
          {members.map((m) => <button key={m.id} aria-pressed={w.includes(m.id)} onClick={() => setW(toggle(w, m.id))} className={chip(w.includes(m.id))}>{m.name}</button>)}
          <button aria-pressed={w.includes("none")} onClick={() => setW(toggle(w, "none"))} className={chip(w.includes("none"))}>Belum ditugaskan</button>
        </div>
        <p className="mt-5 text-[13px] font-bold">Status</p>
        <div role="radiogroup" aria-label="Status" className="mt-2 flex flex-wrap gap-2">
          {([["all", "Semua"], ["todo", "Belum dikerjakan"], ["done", "Sudah dikerjakan"]] as const).map(([v, l]) => <button key={v} role="radio" aria-checked={st === v} onClick={() => setSt(v)} className={chip(st === v)}>{l}</button>)}
        </div>
      </SheetBody>
      <SheetFooter>
        <div className="flex gap-3">
          <Button variant="tonal" size="lg" full onClick={() => { setR([]); setW([]); setSt("all"); }}>Atur ulang</Button>
          <Button size="lg" full onClick={() => { onApply(r, w, st); onClose(); }}>Terapkan</Button>
        </div>
      </SheetFooter>
    </BottomSheet>
  );
}
