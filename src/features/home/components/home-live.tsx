"use client";

import { useState } from "react";
import { AssignSheet } from "@/features/activity/components/assign-sheet";
import { cn } from "@/lib/utils/cn";
import { createClient } from "@/lib/supabase/client";
import { frequencyBadge } from "@/features/activity/recurrence";
import { initialOf, type Member, type Room as DbRoom } from "@/features/activity/types";
import { addDays, jakartaDay, jakartaTime } from "../day";
import { loadOccurrences, type Occurrence } from "../occurrences";
import type { Activity, Room } from "../types";
import { WeeklyTarget } from "./weekly-target";
import { DateSwitcher } from "./date-switcher";
import { TodayActivities } from "./today-activities";
import { RoomGrid } from "./room-grid";

const TONES: Room["tone"][] = ["mint", "periwinkle", "peach", "teal", "lavender"];
type Props = { householdId: string; today: string; weekFrom: string; weekTo: string; members: Member[]; rooms: DbRoom[]; myMemberId: string; initial: Occurrence[]; stars: Record<string, number>; goal: number; canManage: boolean };

/** Weekly target, day switcher, the day's activities and room progress — all from the household's real routines. */
function MemberTabs({ members, value, onChange }: { members: Member[]; value: string | null; onChange: (id: string | null) => void }) {
  if (members.length < 2) return null;
  const tab = (id: string | null, label: string) => (
    <button key={id ?? "all"} role="tab" aria-selected={value === id} onClick={() => onChange(id)} className={cn("h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold transition", value === id ? "bg-brand-accent text-white" : "bg-card text-ink-2 shadow-card")}>{label}</button>
  );
  return <div role="tablist" aria-label="Filter anggota keluarga" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">{tab(null, "Semua")}{members.map((m) => tab(m.id, m.name))}</div>;
}

export function HomeLive({ householdId, today, weekFrom, weekTo, members, rooms, myMemberId, initial, stars: initialStars, goal, canManage }: Props) {
  const [day, setDay] = useState(today);
  const [occs, setOccs] = useState(initial);
  const [loaded, setLoaded] = useState<string[]>(() => Array.from({ length: 7 }, (_, i) => addDays(weekFrom, i)));
  const [stars, setStars] = useState(initialStars);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [whoId, setWhoId] = useState<string | null>(null); // member tab
  const [assigning, setAssigning] = useState<string | null>(null); // activity id

  async function changeDay(next: string) {
    setDay(next); setError(null);
    if (loaded.includes(next)) return;
    setLoading(true);
    try {
      const fresh = await loadOccurrences(createClient(), next, next);
      setOccs((p) => [...p.filter((o) => jakartaDay(o.dueAt) !== next), ...fresh]);
      setLoaded((p) => [...p, next]);
    } catch { setError("Couldn't load activities for that day."); }
    setLoading(false);
  }

  /** Check or uncheck. Completing awards the stars once; unchecking takes that award back (uncomplete_occurrence). */
  async function complete(id: string) {
    const o = occs.find((x) => x.id === id);
    if (!o) return;
    const undo = o.done;
    setBusyId(id); setError(null);
    const { data, error } = await createClient().rpc(undo ? "uncomplete_occurrence" : "complete_occurrence", { occ: id });
    setBusyId(null);
    if (error) { setError(error.code === "42501" ? "This activity isn't assigned to you." : "Couldn't update the activity. Please try again."); return; }
    setOccs((p) => p.map((x) => (x.id === id ? { ...x, done: !undo } : x)));
    const award = Number(data) || 0;
    if (award > 0) { const to = o.assignedIds.includes(myMemberId) ? myMemberId : (o.assignedIds[0] ?? myMemberId); setStars((p) => ({ ...p, [to]: Math.max(0, (p[to] ?? 0) + (undo ? -award : award)) })); }
  }

  async function removeActivity(activityId: string) {
    setError(null);
    const { error } = await createClient().from("activities").update({ is_active: false }).eq("id", activityId); // soft delete keeps star history
    if (error) { setError("Couldn't delete the activity. Please try again."); return false; }
    setOccs((p) => p.filter((o) => o.activityId !== activityId));
    return true;
  }

  async function assign(activityId: string, memberIds: string[]) {
    setBusyId(activityId); setError(null);
    const { error } = await createClient().from("activities").update({ assigned_member_ids: memberIds }).eq("id", activityId);
    setBusyId(null);
    if (error) { setError("Gagal menugaskan. Coba lagi."); return; }
    setOccs((p) => p.map((o) => (o.activityId === activityId ? { ...o, assignedIds: memberIds } : o)));
    setAssigning(null);
  }

  const name = (id: string) => members.find((m) => m.id === id)?.name;
  const dayAll = occs.filter((o) => jakartaDay(o.dueAt) === day);
  const who = members.some((m) => m.id === whoId) ? whoId : null; // member tab; null = everyone
  const dayItems = who ? dayAll.filter((o) => o.assignedIds.includes(who)) : dayAll;
  const activities: Activity[] = dayItems.map((o) => ({
    id: o.id, activityId: o.activityId, time: o.hasTime ? jakartaTime(o.dueAt) : null, title: o.title, xp: o.reward, done: o.done,
    assignees: o.assignedIds.flatMap((i) => { const n = name(i); return n ? [initialOf(n)] : []; }), repeat: o.rule ? frequencyBadge(o.rule).text : undefined, repeatTone: o.rule ? frequencyBadge(o.rule).tone : undefined,
  }));
  const roomStats: Room[] = rooms.map((r, i) => {
    const mine = dayItems.filter((o) => o.roomId === r.id);
    return { id: r.id, name: r.name, category: r.category, done: mine.filter((o) => o.done).length, total: mine.length, tone: TONES[i % TONES.length] };
  });
  const week = occs.filter((o) => { const d = jakartaDay(o.dueAt); return d >= weekFrom && d <= weekTo; });
  const total = members.reduce((n, m) => n + (stars[m.id] ?? 0), 0);

  return (
    <>
      <DateSwitcher day={day} today={today} onChange={changeDay} />
      <TodayActivities target={<WeeklyTarget target={{ stars: total, goal, done: week.filter((o) => o.done).length, total: week.length, members: members.map((m) => ({ name: m.name, stars: stars[m.id] ?? 0 })) }} />} tabs={<MemberTabs members={members} value={who} onChange={setWhoId} />} emptyFiltered={who ? `Tidak ada aktivitas untuk ${name(who)} hari ini.` : null} items={activities} onComplete={complete} busyId={busyId} canManage={canManage} onAssign={setAssigning} onDelete={removeActivity} error={error} loading={loading} />
      <RoomGrid rooms={roomStats} />
      {assigning && <AssignSheet householdId={householdId} members={members} canManage={canManage} busy={busyId === assigning} currentIds={occs.find((o) => o.activityId === assigning)?.assignedIds ?? []} onPick={(ids) => assign(assigning, ids)} onClose={() => setAssigning(null)} />}
    </>
  );
}
