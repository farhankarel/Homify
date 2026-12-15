"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Info, Plus, Send, SlidersHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { roomIcon } from "@/lib/room-icons";
import { cn } from "@/lib/utils/cn";
import { DateSwitcher } from "@/features/home/components/date-switcher";
import { addDays, jakartaDay, jakartaTime, shortDayLabel, viewRange, weekdayLabel, type CalendarView } from "@/features/home/day";
import { loadOccurrences, type Occurrence } from "@/features/home/occurrences";
import { frequencyBadge } from "../recurrence";
import { seedRoutines } from "../seed";
import { initialOf, type Member, type Room } from "../types";
import { activityShareText, whatsappShareUrl } from "../share";
import { RoomSheet } from "./room-sheet";
import { AssignSheet } from "./assign-sheet";
import { FilterSheet, type AssigneeFilter } from "./filter-sheet";
import { DeleteActivitySheet } from "./delete-sheet";
import { MonthOverview } from "./month-overview";
import { TaskCard } from "./task-card";

type Props = { householdId: string; rooms: Room[]; members: Member[]; today: string; initial: Occurrence[]; totalActivities: number; canManage: boolean; initialRoomId?: string };

/** Activity tab: the routines scheduled on a chosen day, per room — same cards as Home (initials + checklist, swipe for edit/delete). */
export function PlanView({ householdId, rooms: initialRooms, members, today, initial, totalActivities, canManage, initialRoomId }: Props) {
  const router = useRouter();
  const [rooms, setRooms] = useState(initialRooms);
  const [addingRoom, setAddingRoom] = useState(false);
  const [who, setWho] = useState<AssigneeFilter>("all"); // assignee filter
  const [filtering, setFiltering] = useState(false);
  const [day, setDay] = useState(today);
  const [occs, setOccs] = useState(initial);
  const [loaded, setLoaded] = useState<string[]>([today]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<CalendarView>("day");
  const [roomId, setRoomId] = useState<string | null>(initialRooms.find((r) => r.id === initialRoomId)?.id ?? initialRooms[0]?.id ?? null); // null = all rooms
  const [assigning, setAssigning] = useState<string | null>(null); // activity id
  const [deleting, setDeleting] = useState<Occurrence | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Moves to `next` day / `nextView`, loading (and materialising) any days of that range we don't have yet. */
  async function go(next: string, nextView: CalendarView = view) {
    setDay(next); setView(nextView); setError(null);
    const { from, to } = viewRange(nextView, next);
    const days: string[] = []; for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
    if (days.every((d) => loaded.includes(d))) return;
    setLoading(true);
    try {
      const fresh = await loadOccurrences(createClient(), from, to);
      setOccs((p) => [...p.filter((o) => { const d = jakartaDay(o.dueAt); return d < from || d > to; }), ...fresh]);
      setLoaded((p) => [...new Set([...p, ...days])]);
    } catch { setError("Gagal memuat aktivitas untuk periode itu."); }
    setLoading(false);
  }
  async function complete(o: Occurrence) {
    setBusyId(o.id); setError(null);
    const { error } = await createClient().rpc(o.done ? "uncomplete_occurrence" : "complete_occurrence", { occ: o.id });
    setBusyId(null);
    if (error) { setError(error.code === "42501" ? "Aktivitas ini tidak ditugaskan kepada Anda." : "Gagal memperbarui aktivitas. Coba lagi."); return; }
    setOccs((p) => p.map((x) => (x.id === o.id ? { ...x, done: !o.done } : x)));
  }
  async function assign(activityId: string, memberId: string | null) {
    setBusyId(activityId); setError(null);
    const { error } = await createClient().from("activities").update({ assigned_member_id: memberId }).eq("id", activityId);
    setBusyId(null);
    if (error) { setError("Gagal menugaskan. Coba lagi."); return; }
    setOccs((p) => p.map((x) => (x.activityId === activityId ? { ...x, assignedId: memberId } : x)));
    setAssigning(null);
  }
  async function remove(activityId: string) {
    setError(null);
    const { error } = await createClient().from("activities").update({ is_active: false }).eq("id", activityId); // soft delete keeps completion/star history
    if (error) { setError("Gagal menghapus. Coba lagi."); return false; }
    setOccs((p) => p.filter((x) => x.activityId !== activityId));
    return true;
  }
  async function loadSuggested() {
    setBusyId("seed"); setError(null);
    try { await seedRoutines(createClient(), householdId, rooms); router.refresh(); } catch { setError("Gagal memuat saran. Coba lagi."); }
    setBusyId(null);
  }

  const name = (id: string | null) => members.find((m) => m.id === id)?.name;
  const inRoom = occs.filter((o) => (roomId === null || o.roomId === roomId) && (who === "all" || (who === "none" ? !o.assignedId : o.assignedId === who)));
  const range = viewRange(view, day);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(range.from, i));
  const counts: Record<string, { done: number; total: number }> = {};
  for (const o of inRoom) { const d = jakartaDay(o.dueAt); const c = (counts[d] ??= { done: 0, total: 0 }); c.total++; if (o.done) c.done++; }
  const shown = inRoom.filter((o) => jakartaDay(o.dueAt) === day);
  const card = (o: Occurrence) => {
    const who = name(o.assignedId); const f = o.rule ? frequencyBadge(o.rule) : null;
    return (
      <TaskCard canManage={canManage} busy={busyId === o.id} onToggle={() => complete(o)} onAssign={() => setAssigning(o.activityId)} onDelete={() => setDeleting(o)}
        task={{ id: o.id, activityId: o.activityId, title: o.title, time: o.hasTime ? jakartaTime(o.dueAt) : null, repeat: f?.text, repeatTone: f?.tone, xp: o.reward, done: o.done, assignees: who ? [initialOf(who)] : [], room: roomId === null ? rooms.find((r) => r.id === o.roomId)?.name : undefined }} />
    );
  };

  return (
    <main className="px-4 pt-2 pb-6">
      <DateSwitcher day={day} today={today} view={view} onChange={(d) => go(d)} />
      <div role="tablist" aria-label="Tampilan kalender" className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-sunken p-1">
        {([["day", "Hari"], ["week", "Minggu"], ["month", "Bulan"]] as const).map(([v, label]) => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => go(day, v)} className={cn("h-9 rounded-full text-[13px] font-bold transition", view === v ? "bg-card text-brand shadow-card" : "text-ink-2")}>{label}</button>
        ))}
      </div>

      {(rooms.length > 0 || canManage) && (
        <div role="tablist" aria-label="Ruangan" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {rooms.map((r) => {
            const Icon = roomIcon(r.category ?? r.name); const on = r.id === roomId;
            return (
              <button key={r.id} role="tab" aria-selected={on} onClick={() => setRoomId(r.id)}
                className={cn("inline-flex h-[38px] shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-semibold transition", on ? "bg-brand-accent text-on-accent shadow-float" : "bg-card text-ink-2")}>
                <Icon className="size-4" aria-hidden />{r.name}
              </button>
            );
          })}
          {canManage && <button onClick={() => setAddingRoom(true)} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-tint px-4 text-[13px] font-bold text-brand"><Plus className="size-4" aria-hidden />Ruangan</button>}
        </div>
      )}

      <div className="mt-4 flex items-start gap-2">
        {totalActivities > 0 ? <p className="flex flex-1 items-start gap-2 text-[13px] leading-5 text-muted"><Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />Kami telah menyiapkan aktivitas untuk setiap ruangan, klik assign untuk membagi tugas</p> : <span className="flex-1" />}
        {rooms.length > 0 && (
          <button aria-label="Filter aktivitas" aria-haspopup="dialog" onClick={() => setFiltering(true)} className={cn("relative inline-flex size-10 shrink-0 items-center justify-center rounded-full shadow-card", who !== "all" || roomId === null ? "bg-brand-accent text-on-accent" : "bg-card text-ink")}>
            <SlidersHorizontal className="size-[18px]" aria-hidden />
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}

      {rooms.length > 0 && (() => {
        const room = rooms.find((r) => r.id === roomId);
        const text = activityShareText({ view, day, room: room?.name ?? "Semua ruangan", who: who === "all" ? null : who === "none" ? "Belum ditugaskan" : name(who) ?? null, occs: inRoom.filter((o) => { const d = jakartaDay(o.dueAt); return d >= range.from && d <= range.to; }), nameOf: name });
        const empty = inRoom.every((o) => { const d = jakartaDay(o.dueAt); return d < range.from || d > range.to; });
        return empty
          ? <span aria-disabled className="mt-3 inline-flex h-9 items-center gap-2 rounded-full bg-sunken px-4 text-xs font-bold text-ink-3"><Send className="size-4" aria-hidden />Bagikan via WhatsApp</span>
          : <a href={whatsappShareUrl(text)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-9 items-center gap-2 rounded-full bg-brand px-4 text-xs font-bold text-white shadow-float"><Send className="size-4" aria-hidden />Bagikan via WhatsApp</a>;
      })()}

      {totalActivities === 0 && canManage && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg bg-card p-6 text-center shadow-card">
          <Sparkles className="size-6 text-brand" aria-hidden />
          <p className="text-sm text-ink-2">Belum ada aktivitas. Kami bisa membuat rutinitas awal berdasarkan ruangan Anda.</p>
          <Button disabled={busyId === "seed" || rooms.length === 0} onClick={loadSuggested}>{busyId === "seed" ? "Memuat…" : "Muat saran rutinitas"}</Button>
        </div>
      )}

      {loading ? <div aria-busy className="mt-4 h-24 animate-pulse rounded-lg bg-sunken" /> : view === "day" ? (
        <ul className="mt-4 flex flex-col gap-3">
          {shown.map((o) => <li key={o.id}>{card(o)}</li>)}
          {rooms.length > 0 && shown.length === 0 && totalActivities > 0 && <li className="rounded-lg bg-card p-5 text-center text-sm text-ink-2 shadow-card">Belum ada aktivitas di ruangan ini pada tanggal ini.</li>}
        </ul>
      ) : view === "week" ? (
        <div className="mt-4 flex flex-col gap-4">
          {weekDays.map((d) => {
            const list = inRoom.filter((o) => jakartaDay(o.dueAt) === d); const c = counts[d];
            return (
              <section key={d} aria-label={`${weekdayLabel(d)}, ${shortDayLabel(d)}`}>
                <div className="mb-2 flex items-center justify-between px-1">
                  <h2 className={cn("text-[13px] font-bold", d === today && "text-brand")}>{weekdayLabel(d)}, {shortDayLabel(d)}{d === today && " · Hari ini"}</h2>
                  <span className="text-[11px] font-semibold text-ink-2">{c ? `${c.done}/${c.total} selesai` : "—"}</span>
                </div>
                {list.length === 0 ? <p className="rounded-lg bg-card/60 px-4 py-3 text-xs text-ink-3">Tidak ada aktivitas</p> : <ul className="flex flex-col gap-3">{list.map((o) => <li key={o.id}>{card(o)}</li>)}</ul>}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-4"><MonthOverview day={day} today={today} counts={counts} onPick={(d) => go(d, "day")} /></div>
      )}

      {canManage && rooms.length > 0 && (
        <Link href={`/activity-plan/new?room=${roomId ?? ""}`} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sunken text-base font-medium text-ink"><Plus className="size-5 text-brand" aria-hidden />Add Activity</Link>
      )}

      {filtering && <FilterSheet rooms={rooms} members={members} roomId={roomId} who={who} onClose={() => setFiltering(false)} onApply={(r, w) => { setRoomId(r); setWho(w); }} />}
      {addingRoom && <RoomSheet householdId={householdId} rooms={rooms} onClose={() => setAddingRoom(false)} onCreated={(r) => { setRooms((p) => [...p, r]); setRoomId(r.id); setAddingRoom(false); }} />}
      {assigning && <AssignSheet householdId={householdId} members={members} canManage={canManage} busy={busyId === assigning} currentId={occs.find((o) => o.activityId === assigning)?.assignedId ?? null} onPick={(m) => assign(assigning, m)} onClose={() => setAssigning(null)} />}
      {deleting && <DeleteActivitySheet title={deleting.title} onClose={() => setDeleting(null)} onConfirm={() => remove(deleting.activityId)} />}
    </main>
  );
}
