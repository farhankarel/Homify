"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Share2, SlidersHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOrigin } from "@/lib/use-origin";
import { createClient } from "@/lib/supabase/client";
import { BackButton } from "@/components/layout/back-button";
import { Fab } from "@/components/layout/fab";
import { DatePickerSheet } from "@/components/ui/date-picker";
import { cn } from "@/lib/utils/cn";
import { addDays, dayLabel, monthLabel, weekLabel, jakartaDay, jakartaTime, shortDayLabel, viewRange, weekdayLabel, type CalendarView } from "@/features/home/day";
import { loadOccurrences, type Occurrence } from "@/features/home/occurrences";
import { frequencyBadge } from "../recurrence";
import { ActivityCatalogSheet } from "./catalog-sheet";
import type { ExploreArticle } from "../explore";
import { initialOf, type Member, type Room } from "../types";
import { activityShareText, whatsappShareUrl } from "../share";
import { RoomSheet } from "./room-sheet";
import { AssignSheet } from "./assign-sheet";
import { FilterSheet } from "./filter-sheet";
import { DeleteActivitySheet } from "./delete-sheet";
import { MonthOverview } from "./month-overview";
import { TaskCard } from "./task-card";

type Props = { householdId: string; rooms: Room[]; members: Member[]; today: string; initialDay: string; initialView: CalendarView; initial: Occurrence[]; totalActivities: number; canManage: boolean; initialRoomId?: string; existing: { id: string; title: string; roomId: string | null }[]; added: string[]; explore: ExploreArticle[]; addParam?: string };

/** Activity tab: the routines scheduled on a chosen day, per room — same cards as Home (initials + checklist, swipe for edit/delete). */
export function PlanView({ householdId, rooms: initialRooms, members, today, initialDay, initialView, initial, totalActivities, canManage, initialRoomId, added, explore, existing, addParam }: Props) {
  const origin = useOrigin();
  const [rooms, setRooms] = useState(initialRooms);
  const [addingRoom, setAddingRoom] = useState(false);
  const [who, setWho] = useState<string[]>([]); // assignee filter: member ids and/or "none"; empty = everyone
  const [status, setStatus] = useState<"all" | "todo" | "done">("all"); // completion filter
  const [filtering, setFiltering] = useState(false);
  const [day, setDay] = useState(initialDay);
  const [occs, setOccs] = useState(initial);
  const [loaded, setLoaded] = useState<string[]>(() => { const { from, to } = viewRange(initialView, initialDay); const d: string[] = []; for (let x = from; x <= to; x = addDays(x, 1)) d.push(x); return d; });
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<CalendarView>(initialView);
  const [picking, setPicking] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);
  const [roomIds, setRoomIds] = useState<string[]>(initialRooms.some((r) => r.id === initialRoomId) ? [initialRoomId!] : []); // empty = all rooms
  const [assigning, setAssigning] = useState<string | null>(null); // activity id
  const [deleting, setDeleting] = useState<Occurrence | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false); // bulk-delete mode
  const [picked, setPicked] = useState<string[]>([]); // activity ids
  const [bulk, setBulk] = useState(false);
  const [catalog, setCatalog] = useState(addParam === "1" && canManage);
  const router = useRouter();
  useEffect(() => { if (addParam) window.history.replaceState(null, "", "/activity-plan"); }, [addParam]); // drop ?add=1 so a refresh does not reopen the sheet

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
  async function assign(activityId: string, memberIds: string[]) {
    setBusyId(activityId); setError(null);
    const { error } = await createClient().from("activities").update({ assigned_member_ids: memberIds }).eq("id", activityId);
    setBusyId(null);
    if (error) { setError("Gagal menugaskan. Coba lagi."); return; }
    setOccs((p) => p.map((x) => (x.activityId === activityId ? { ...x, assignedIds: memberIds } : x)));
    setAssigning(null);
  }
  async function remove(activityId: string) {
    setError(null);
    const { error } = await createClient().from("activities").update({ is_active: false }).eq("id", activityId); // soft delete keeps completion/star history
    if (error) { setError("Gagal menghapus. Coba lagi."); return false; }
    setOccs((p) => p.filter((x) => x.activityId !== activityId));
    return true;
  }
  async function removeMany(ids: string[]) {
    setError(null);
    const { error } = await createClient().from("activities").update({ is_active: false }).in("id", ids); // soft delete, same as the single delete
    if (error) { setError("Gagal menghapus. Coba lagi."); return false; }
    setOccs((p) => p.filter((x) => !ids.includes(x.activityId)));
    setPicked([]); setSelecting(false);
    return true;
  }

  const name = (id: string) => members.find((m) => m.id === id)?.name;
  const inRoom = occs.filter((o) => (roomIds.length === 0 || (o.roomId !== null && roomIds.includes(o.roomId))) && (who.length === 0 || who.some((w) => (w === "none" ? o.assignedIds.length === 0 : o.assignedIds.includes(w)))) && (status === "all" || (status === "done" ? o.done : !o.done)));
  const range = viewRange(view, day);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(range.from, i));
  const counts: Record<string, { done: number; total: number }> = {};
  for (const o of inRoom) { const d = jakartaDay(o.dueAt); const c = (counts[d] ??= { done: 0, total: 0 }); c.total++; if (o.done) c.done++; }
  const shown = inRoom.filter((o) => jakartaDay(o.dueAt) === day);
  const visible = [...new Set((view === "week" ? inRoom.filter((o) => { const d = jakartaDay(o.dueAt); return d >= range.from && d <= range.to; }) : shown).map((o) => o.activityId))];
  const card = (o: Occurrence) => {
    const names = o.assignedIds.flatMap((i) => name(i) ?? []); const f = o.rule ? frequencyBadge(o.rule) : null;
    return (
      <TaskCard selecting={selecting} selected={picked.includes(o.activityId)} onSelect={() => setPicked((p) => (p.includes(o.activityId) ? p.filter((x) => x !== o.activityId) : [...p, o.activityId]))} canManage={canManage} busy={busyId === o.id} onToggle={() => complete(o)} onAssign={() => setAssigning(o.activityId)} onDelete={() => setDeleting(o)}
        task={{ id: o.id, activityId: o.activityId, title: o.title, time: o.hasTime ? jakartaTime(o.dueAt) : null, repeat: f?.text, repeatTone: f?.tone, xp: o.reward, done: o.done, assignees: names.map(initialOf) }} />
    );
  };

  const filtered = who.length > 0 || roomIds.length > 0 || status !== "all";
  const shareText = activityShareText({ view, day, room: roomIds.length ? rooms.filter((r) => roomIds.includes(r.id)).map((r) => r.name).join(", ") : "Semua ruangan", who: who.length ? who.map((w) => (w === "none" ? "Belum ditugaskan" : name(w) ?? "")).filter(Boolean).join(", ") : null, occs: inRoom.filter((o) => { const d = jakartaDay(o.dueAt); return d >= range.from && d <= range.to; }), nameOf: name, link: origin ? `${origin}/activity-plan?date=${day}&view=${view}` : undefined });
  const shareEmpty = inRoom.every((o) => { const d = jakartaDay(o.dueAt); return d < range.from || d > range.to; });
  const periods: [CalendarView, string][] = [["day", day === today ? "Today" : "Day"], ["week", "Week"], ["month", "Month"]];
  const dateText = view === "day" ? dayLabel(day) : view === "week" ? weekLabel(day) : monthLabel(day);

  return (
    <main className="px-4 pt-3 pb-6">
      <header className="relative flex h-10 items-center justify-between">
        <BackButton fallback="/home" />
        <h1 className="absolute inset-x-12 text-center text-[19px] leading-6 font-bold tracking-[-0.3px] text-ink">All Activity</h1>
        <div className="flex items-center gap-1">
          {canManage && view !== "month" && <button onClick={() => { setSelecting((s) => !s); setPicked([]); }} className="h-9 rounded-full px-3 text-[13px] font-bold text-brand hover:bg-sunken">{selecting ? "Batal" : "Pilih"}</button>}
        {shareEmpty ? <span aria-disabled aria-label="Bagikan via WhatsApp (tidak ada aktivitas)" className="inline-flex size-10 items-center justify-center text-ink-3"><Share2 className="size-6" aria-hidden /></span>
          : <a href={whatsappShareUrl(shareText)} target="_blank" rel="noopener noreferrer" aria-label="Bagikan via WhatsApp" className="inline-flex size-10 items-center justify-center rounded-full text-ink hover:bg-sunken"><Share2 className="size-6" aria-hidden /></a>}
        </div>
      </header>

      <div className="relative mt-6 flex items-center gap-3">
        <div className="flex h-12 flex-1 items-center justify-between rounded-xl bg-card px-4 shadow-card">
          <button aria-haspopup="listbox" aria-expanded={periodOpen} onClick={() => setPeriodOpen((o) => !o)} className="inline-flex items-center gap-2 text-base font-medium text-ink">
            {periods.find(([v]) => v === view)![1]}<ChevronDown className="size-[18px] text-slate" aria-hidden />
          </button>
          <button onClick={() => setPicking(true)} aria-label={`${dateText}. Pilih tanggal`} aria-live="polite" className="inline-flex items-center gap-2 text-base font-medium text-ink">
            {dateText}<ChevronDown className="size-[18px] text-slate" aria-hidden />
          </button>
        </div>
        <button aria-label="Filter aktivitas" aria-haspopup="dialog" onClick={() => setFiltering(true)} className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-slate shadow-card">
          <SlidersHorizontal className="size-5" aria-hidden />
          {filtered && <span aria-hidden className="absolute top-1 right-1 size-2.5 rounded-full bg-brand-accent" />}
        </button>
        {periodOpen && (
          <>
            <button aria-label="Tutup" tabIndex={-1} onClick={() => setPeriodOpen(false)} className="fixed inset-0 z-10 cursor-default" />
            <ul role="listbox" aria-label="Periode" className="absolute top-14 left-0 z-20 w-36 overflow-hidden rounded-xl bg-card py-1 shadow-fab">
              {periods.map(([v, label]) => (
                <li key={v} role="option" aria-selected={view === v}>
                  <button onClick={() => { setPeriodOpen(false); go(day, v); }} className="flex h-11 w-full items-center justify-between px-4 text-sm font-medium text-ink hover:bg-canvas">{label}{view === v && <Check className="size-4 text-brand" aria-hidden />}</button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}

      {totalActivities === 0 && canManage && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg bg-card p-6 text-center shadow-card">
          <Sparkles className="size-6 text-brand" aria-hidden />
          <p className="text-sm text-ink-2">Belum ada aktivitas. Pilih dari daftar aktivitas siap pakai yang sudah berisi jadwal, inventaris, dan artikel terkait.</p>
          <Button disabled={rooms.length === 0} onClick={() => setCatalog(true)}>Pilih aktivitas</Button>
        </div>
      )}

      {loading ? <div aria-busy className="mt-4 h-24 animate-pulse rounded-lg bg-sunken" /> : view === "day" ? (
        <ul className="mt-4 flex flex-col gap-3">
          {shown.map((o) => <li key={o.id}>{card(o)}</li>)}
          {rooms.length > 0 && shown.length === 0 && totalActivities > 0 && <li className="rounded-lg bg-card p-5 text-center text-sm text-ink-2 shadow-card">Belum ada aktivitas pada tanggal ini.</li>}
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

      {!selecting && <Fab />}
      {selecting && (
        <div className="fixed inset-x-0 bottom-20 z-30 mx-auto flex w-full max-w-[430px] items-center gap-3 px-4">
          <Button variant="tonal" size="lg" onClick={() => setPicked(picked.length === visible.length ? [] : visible)}>{picked.length === visible.length && picked.length > 0 ? "Batal pilih" : "Pilih semua"}</Button>
          <Button variant="warning" size="lg" full disabled={picked.length === 0} onClick={() => setBulk(true)}>Hapus{picked.length ? ` (${picked.length})` : ""}</Button>
        </div>
      )}
      {catalog && <ActivityCatalogSheet householdId={householdId} rooms={rooms} added={added} explore={explore} existing={existing} onDone={() => router.replace(`/activity-plan?add=${Date.now()}`)} onClose={() => setCatalog(false)} />}
      {picking && <DatePickerSheet value={day} today={today} onClose={() => setPicking(false)} onPick={(d) => { setPicking(false); go(d); }} />}
      {filtering && <FilterSheet canAddRoom={canManage} onAddRoom={() => setAddingRoom(true)} rooms={rooms} members={members} roomIds={roomIds} who={who} status={status} onClose={() => setFiltering(false)} onApply={(r, w, st) => { setRoomIds(r); setWho(w); setStatus(st); }} />}
      {addingRoom && <RoomSheet householdId={householdId} rooms={rooms} onClose={() => setAddingRoom(false)} onCreated={(r) => { setRooms((p) => [...p, r]); setRoomIds((p) => [...p, r.id]); setAddingRoom(false); }} />}
      {assigning && <AssignSheet householdId={householdId} members={members} canManage={canManage} busy={busyId === assigning} currentIds={occs.find((o) => o.activityId === assigning)?.assignedIds ?? []} onPick={(ids) => assign(assigning, ids)} onClose={() => setAssigning(null)} />}
      {bulk && <DeleteActivitySheet title="" count={picked.length} onClose={() => setBulk(false)} onConfirm={() => removeMany(picked)} />}
      {deleting && <DeleteActivitySheet title={deleting.title} onClose={() => setDeleting(null)} onConfirm={() => remove(deleting.activityId)} />}
    </main>
  );
}
