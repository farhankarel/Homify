"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, ChevronRight, Package, Plus, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/avatar";
import { createClient } from "@/lib/supabase/client";
import { roomIcon } from "@/lib/room-icons";
import { cn } from "@/lib/utils/cn";
import { initialOf, type ActivityLink, type InventoryOption, type LibraryOption, type Member, type Room } from "../types";
import { ScheduleSheet, formatWhen, repeatLabel } from "./schedule-sheet";
import { InventorySheet } from "./inventory-sheet";
import { LinkSheet } from "./link-sheet";
import { RoomSheet } from "./room-sheet";

export type FormInitial = {
  id?: string; title: string; note: string; roomId: string | null; startISO: string; rule: string | null;
  assignedIds: string[]; inventoryIds: string[]; link: ActivityLink | null; reward: number;
};
type Props = {
  mode: "new" | "edit"; householdId: string; userId: string; rooms: Room[]; members: Member[];
  inventory: InventoryOption[]; library: LibraryOption[]; initial: FormInitial;
};

const field = "w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium placeholder:text-ink-3 outline-none focus-visible:ring-2 focus-visible:ring-brand";
const rowBtn = "flex w-full items-center gap-3 rounded-md bg-canvas-alt px-4 py-3.5 text-left text-[13px] font-medium";

export function ActivityForm({ mode, householdId, userId, rooms: initialRooms, members, inventory, library, initial }: Props) {
  const router = useRouter();
  const [rooms, setRooms] = useState(initialRooms);
  const [title, setTitle] = useState(initial.title);
  const [note, setNote] = useState(initial.note);
  const [roomId, setRoomId] = useState(initial.roomId);
  const [start, setStart] = useState(() => new Date(initial.startISO));
  const [rule, setRule] = useState(initial.rule);
  const [assignedIds, setAssignedIds] = useState(initial.assignedIds);
  const [invIds, setInvIds] = useState(initial.inventoryIds);
  const [link, setLink] = useState(initial.link);
  const [sheet, setSheet] = useState<null | "schedule" | "inventory" | "link" | "room">(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = title.trim().length > 0 && !!roomId;
  const invNames = invIds.map((id) => inventory.find((i) => i.id === id)?.name).filter(Boolean).join(", ");
  const linkText = link?.kind === "library" ? `${library.find((c) => c.id === link.id)?.title ?? "Item Library"} (Library Saya)` : link?.kind === "url" ? new URL(link.url).hostname : "";
  const edit = mode === "edit";

  async function save() {
    if (!valid || saving) return;
    setSaving(true); setError(null);
    const supabase = createClient();
    try {
      let contentId: string | null = null;
      if (link?.kind === "library") contentId = link.id;
      if (link?.kind === "url") {
        const host = new URL(link.url).hostname.replace(/^www\./, "");
        const { data, error } = await supabase.from("contents").insert({ household_id: householdId, title: host, source_url: link.url, platform: host, created_by: userId }).select("id").single();
        if (error) throw new Error(error.message);
        contentId = data.id;
      }
      const row = {
        household_id: householdId, room_id: roomId, title: title.trim().slice(0, 120), description: note.trim().slice(0, 500) || null,
        assigned_member_ids: assignedIds, start_at: start.toISOString(), recurrence_rule: rule, has_time: true, related_content_id: contentId,
      };
      let id = initial.id;
      if (id) {
        const { error } = await supabase.from("activities").update(row).eq("id", id);
        if (error) throw new Error(error.message);
        // Schedule may have changed: drop today's and future pending occurrences so they regenerate from the new rule.
        const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
        const cleared = await supabase.from("activity_occurrences").delete().eq("activity_id", id).eq("status", "pending").gte("due_at", todayStart.toISOString());
        if (cleared.error) throw new Error(cleared.error.message);
      } else {
        const { data, error } = await supabase.from("activities").insert({ ...row, reward_stars: initial.reward }).select("id").single();
        if (error) throw new Error(error.message);
        id = data.id as string;
      }
      const removed = initial.inventoryIds.filter((x) => !invIds.includes(x));
      const added = invIds.filter((x) => !initial.inventoryIds.includes(x));
      if (removed.length) { const { error } = await supabase.from("activity_inventory_items").delete().eq("activity_id", id).in("inventory_item_id", removed); if (error) throw new Error(error.message); }
      if (added.length) { const { error } = await supabase.from("activity_inventory_items").insert(added.map((inventory_item_id) => ({ activity_id: id, inventory_item_id, household_id: householdId }))); if (error) throw new Error(error.message); }
      router.push(id && edit ? `/activity-plan/${id}` : `/activity-plan?room=${roomId}`);
      router.refresh();
    } catch {
      setError("Gagal menyimpan aktivitas. Coba lagi.");
      setSaving(false);
    }
  }

  const rooms_ = (
    <div role="radiogroup" aria-label="Ruangan" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
      {rooms.map((r) => {
        const Icon = roomIcon(r.category ?? r.name); const on = r.id === roomId;
        return (
          <button key={r.id} role="radio" aria-checked={on} onClick={() => setRoomId(r.id)}
            className={cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-bold", on ? "border-mint bg-mint/60 text-on-mint" : "border-outline/60 bg-card text-ink-2")}>
            <Icon className="size-4" aria-hidden />{r.name}
          </button>
        );
      })}
      <button type="button" onClick={() => setSheet("room")} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-dashed border-brand/50 px-4 text-[13px] font-bold text-brand"><Plus className="size-4" aria-hidden />Ruangan baru</button>
    </div>
  );
  const nameField = <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} aria-label="Aktivitas" placeholder="Nama aktivitas" className={edit ? cn(field, "font-semibold") : field} />;
  const when = <span suppressHydrationWarning>{formatWhen(start)}</span>;
  const assign = (
    <div>
      {edit && <p className="mb-2 text-[13px] font-semibold">Tugaskan ke: <span className="font-normal text-ink-3">(bisa lebih dari satu)</span></p>}
      <div role="group" aria-label="Tugaskan ke (bisa lebih dari satu)" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
        {members.map((m) => {
          const on = assignedIds.includes(m.id);
          return (
            <button key={m.id} aria-pressed={on} onClick={() => setAssignedIds((p) => (on ? p.filter((x) => x !== m.id) : [...p, m.id]))}
              className={cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-full border pr-4 pl-1.5 text-[13px] font-semibold", on ? "border-lavender bg-lavender text-on-lavender" : "border-outline/40 bg-card text-ink-2")}>
              <Avatar initials={initialOf(m.name)} className={on ? "size-7 bg-on-lavender text-white" : "size-7"} />{m.isMe && !edit ? m.name : m.name}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-canvas-alt">
      <header className="flex items-center gap-3 px-4 pt-4">
        <Link href={edit && initial.id ? `/activity-plan/${initial.id}` : "/activity-plan"} aria-label="Tutup" className="inline-flex size-11 items-center justify-center rounded-full bg-card shadow-card"><X className="size-5" aria-hidden /></Link>
        <h1 className="flex-1 text-[17px] font-bold tracking-[-0.425px]">{edit ? "Ubah Aktivitas" : "Aktivitas Baru"}</h1>
        <span className="inline-flex h-7 items-center gap-1 rounded-full bg-peach px-3 text-[11px] font-bold text-on-peach"><Star className="size-3 fill-current" aria-hidden />{initial.reward} Bintang</span>
      </header>

      <main className="px-4 pt-5">
        <div className="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-card">
          {edit ? <>{rooms_}{nameField}</> : <>{nameField}{rooms_}</>}
          {edit ? (
            <button onClick={() => setSheet("schedule")} className={cn(rowBtn, "justify-between")}>
              <span><span className="text-ink-2">Ulangi: </span>{repeatLabel(rule)}</span>{when}
            </button>
          ) : (
            <div className="grid grid-cols-[1.1fr_1fr] gap-3">
              <button onClick={() => setSheet("schedule")} className={rowBtn} aria-label="Tanggal dan waktu">{when}</button>
              <button onClick={() => setSheet("schedule")} className={rowBtn}><span><span className="text-ink-2">Ulangi: </span><span className="text-xs">{repeatLabel(rule)}</span></span></button>
            </div>
          )}
          <button onClick={() => setSheet("inventory")} className={cn(rowBtn, edit && "font-semibold")}>
            {edit && <Package className="size-[18px] shrink-0" aria-hidden />}
            <span className={cn("flex-1 truncate", !invNames && "text-ink-3 font-normal")}>{invNames || "Inventaris terkait"}</span>{edit && <ChevronRight className="size-4 text-ink-2" aria-hidden />}
          </button>
          <button onClick={() => setSheet("link")} className={cn(rowBtn, edit && "font-semibold")}>
            {edit && <BookOpen className="size-[18px] shrink-0" aria-hidden />}
            <span className={cn("flex-1 truncate", !linkText && "text-ink-3 font-normal")}>{linkText || "Tambah artikel atau tautan"}</span>{edit && <ChevronRight className="size-4 text-ink-2" aria-hidden />}
          </button>
          {edit && <input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} aria-label="Catatan" placeholder="Catatan:" className={field} />}
          {assign}
        </div>
      </main>

      <div className="mt-auto flex flex-col gap-2 px-4 pt-6 pb-6">
        {error && <p role="alert" className="text-center text-xs font-semibold text-danger">{error}</p>}
        <Button size="lg" full disabled={!valid || saving} onClick={save} className="disabled:bg-sunken disabled:text-ink-3 disabled:opacity-100 disabled:shadow-none">{saving ? "Menyimpan…" : "Simpan"}</Button>
      </div>

      {sheet === "schedule" && <ScheduleSheet start={start} rule={rule} onClose={() => setSheet(null)} onApply={(s, r) => { setStart(s); setRule(r); setSheet(null); }} />}
      {sheet === "inventory" && <InventorySheet options={inventory} selected={invIds} onClose={() => setSheet(null)} onApply={(ids) => { setInvIds(ids); setSheet(null); }} />}
      {sheet === "room" && <RoomSheet householdId={householdId} rooms={rooms} onClose={() => setSheet(null)} onCreated={(r) => { setRooms((p) => [...p, r]); setRoomId(r.id); setSheet(null); }} />}
      {sheet === "link" && <LinkSheet library={library} value={link} onClose={() => setSheet(null)} onApply={(v) => { setLink(v); setSheet(null); }} />}
    </div>
  );
}
