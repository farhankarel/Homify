"use client";

import { useState } from "react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { AREAS } from "@/features/onboarding/data";
import { createClient } from "@/lib/supabase/client";
import { roomIcon } from "@/lib/room-icons";
import { cn } from "@/lib/utils/cn";
import type { Room } from "../types";

/** Create a new room (group) for this household. The type only picks the icon; the name is free text. */
export function RoomSheet({ householdId, rooms, onCreated, onClose }: { householdId: string; rooms: Room[]; onCreated: (r: Room) => void; onClose: () => void }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("Other");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clean = name.trim().slice(0, 40);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!clean || busy) return;
    if (rooms.some((r) => r.name.trim().toLowerCase() === clean.toLowerCase())) { setError("Nama ruangan sudah ada."); return; }
    setBusy(true); setError(null);
    const { data, error } = await createClient().from("rooms").insert({ household_id: householdId, name: clean, category }).select("id, name, category").single();
    if (error) { setError("Gagal membuat ruangan. Coba lagi."); setBusy(false); return; }
    onCreated({ id: data.id as string, name: data.name as string, category: data.category as string | null });
  }

  return (
    <BottomSheet title="Ruangan Baru" onClose={onClose}>
      <SheetBody>
        <form id="room-form" onSubmit={create}>
          <label htmlFor="room-name" className="text-[13px] font-bold">Nama ruangan</label>
          <input id="room-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g., Taman Belakang" className="mt-2 w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 placeholder:text-ink-3 focus-visible:ring-2 focus-visible:ring-brand" />
        </form>
        <p className="mt-4 text-[13px] font-bold">Ikon</p>
        <div role="radiogroup" aria-label="Jenis ruangan" className="mt-2 flex flex-wrap gap-2">
          {AREAS.map((a) => { const Icon = roomIcon(a); const on = category === a; return (
            <button key={a} type="button" role="radio" aria-checked={on} onClick={() => setCategory(a)} className={cn("inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold", on ? "bg-brand text-white" : "bg-sunken text-ink-2")}><Icon className="size-4" aria-hidden />{a}</button>
          ); })}
        </div>
        <p className="mt-3 text-[11px] text-ink-2">Ruangan baru dimulai tanpa aktivitas. Tambahkan aktivitas lewat form ini.</p>
        {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter><Button type="submit" form="room-form" size="lg" full disabled={!clean || busy}>{busy ? "Menyimpan…" : "Buat Ruangan"}</Button></SheetFooter>
    </BottomSheet>
  );
}
