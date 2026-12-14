"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Info, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { roomIcon } from "@/lib/room-icons";
import { cn } from "@/lib/utils/cn";
import { DateSwitcher } from "@/features/home/components/date-switcher";
import { jakartaDay, jakartaTime } from "@/features/home/day";
import { loadOccurrences, type Occurrence } from "@/features/home/occurrences";
import { frequencyBadge } from "../recurrence";
import { seedRoutines } from "../seed";
import { initialOf, type Member, type Room } from "../types";
import { AssignSheet } from "./assign-sheet";
import { DeleteActivitySheet } from "./delete-sheet";
import { TaskCard } from "./task-card";

type Props = { householdId: string; rooms: Room[]; members: Member[]; today: string; initial: Occurrence[]; totalActivities: number; canManage: boolean; initialRoomId?: string };

/** Activity tab: the routines scheduled on a chosen day, per room — same cards as Home (initials + checklist, swipe for edit/delete). */
export function PlanView({ householdId, rooms, members, today, initial, totalActivities, canManage, initialRoomId }: Props) {
  const router = useRouter();
  const [day, setDay] = useState(today);
  const [occs, setOccs] = useState(initial);
  const [loaded, setLoaded] = useState<string[]>([today]);
  const [loading, setLoading] = useState(false);
  const [roomId, setRoomId] = useState(rooms.find((r) => r.id === initialRoomId)?.id ?? rooms[0]?.id);
  const [assigning, setAssigning] = useState<string | null>(null); // activity id
  const [deleting, setDeleting] = useState<Occurrence | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function changeDay(next: string) {
    setDay(next); setError(null);
    if (loaded.includes(next)) return;
    setLoading(true);
    try {
      const fresh = await loadOccurrences(createClient(), next, next);
      setOccs((p) => [...p.filter((o) => jakartaDay(o.dueAt) !== next), ...fresh]);
      setLoaded((p) => [...p, next]);
    } catch { setError("Gagal memuat aktivitas untuk tanggal itu."); }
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
  const shown = occs.filter((o) => o.roomId === roomId && jakartaDay(o.dueAt) === day);

  return (
    <main className="px-4 pt-2 pb-6">
      <DateSwitcher day={day} today={today} onChange={changeDay} />

      {rooms.length > 0 && (
        <div role="tablist" aria-label="Ruangan" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {rooms.map((r) => {
            const Icon = roomIcon(r.category ?? r.name); const on = r.id === roomId;
            return (
              <button key={r.id} role="tab" aria-selected={on} onClick={() => setRoomId(r.id)}
                className={cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition", on ? "bg-brand text-white shadow-float" : "bg-card text-ink-2 shadow-card")}>
                <Icon className="size-4" aria-hidden />{r.name}
              </button>
            );
          })}
        </div>
      )}

      {totalActivities > 0 && (
        <p className="mt-4 flex items-start gap-2 text-[13px] leading-5 text-ink-2"><Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />Kami telah menyiapkan aktivitas untuk setiap ruangan, klik assign untuk membagi tugas</p>
      )}
      {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}

      {totalActivities === 0 && canManage && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg bg-card p-6 text-center shadow-card">
          <Sparkles className="size-6 text-brand" aria-hidden />
          <p className="text-sm text-ink-2">Belum ada aktivitas. Kami bisa membuat rutinitas awal berdasarkan ruangan Anda.</p>
          <Button disabled={busyId === "seed" || rooms.length === 0} onClick={loadSuggested}>{busyId === "seed" ? "Memuat…" : "Muat saran rutinitas"}</Button>
        </div>
      )}

      {loading ? <div aria-busy className="mt-4 h-24 animate-pulse rounded-lg bg-sunken" /> : (
        <ul className="mt-4 flex flex-col gap-3">
          {shown.map((o) => {
            const who = name(o.assignedId); const f = o.rule ? frequencyBadge(o.rule) : null;
            return (
              <li key={o.id}>
                <TaskCard canManage={canManage} busy={busyId === o.id} onToggle={() => complete(o)} onAssign={() => setAssigning(o.activityId)} onDelete={() => setDeleting(o)}
                  task={{ id: o.id, activityId: o.activityId, title: o.title, time: o.hasTime ? jakartaTime(o.dueAt) : null, repeat: f?.text, repeatTone: f?.tone, xp: o.reward, done: o.done, assignees: who ? [initialOf(who)] : [] }} />
              </li>
            );
          })}
          {rooms.length > 0 && shown.length === 0 && totalActivities > 0 && <li className="rounded-lg bg-card p-5 text-center text-sm text-ink-2 shadow-card">Belum ada aktivitas di ruangan ini pada tanggal ini.</li>}
        </ul>
      )}

      {canManage && rooms.length > 0 && (
        <Link href={`/activity-plan/new?room=${roomId ?? ""}`} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sunken text-sm font-bold text-ink"><Plus className="size-5 text-brand" aria-hidden />Add Activity</Link>
      )}

      {assigning && <AssignSheet householdId={householdId} members={members} canManage={canManage} busy={busyId === assigning} currentId={occs.find((o) => o.activityId === assigning)?.assignedId ?? null} onPick={(m) => assign(assigning, m)} onClose={() => setAssigning(null)} />}
      {deleting && <DeleteActivitySheet title={deleting.title} onClose={() => setDeleting(null)} onConfirm={() => remove(deleting.activityId)} />}
    </main>
  );
}
