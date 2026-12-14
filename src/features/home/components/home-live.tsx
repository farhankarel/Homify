"use client";

import { useState } from "react";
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
type Props = { today: string; weekFrom: string; weekTo: string; members: Member[]; rooms: DbRoom[]; myMemberId: string; initial: Occurrence[]; stars: Record<string, number>; goal: number; canManage: boolean };

/** Weekly target, day switcher, the day's activities and room progress — all from the household's real routines. */
export function HomeLive({ today, weekFrom, weekTo, members, rooms, myMemberId, initial, stars: initialStars, goal, canManage }: Props) {
  const [day, setDay] = useState(today);
  const [occs, setOccs] = useState(initial);
  const [loaded, setLoaded] = useState<string[]>(() => Array.from({ length: 7 }, (_, i) => addDays(weekFrom, i)));
  const [stars, setStars] = useState(initialStars);
  const [loading, setLoading] = useState(false);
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
    } catch { setError("Couldn't load activities for that day."); }
    setLoading(false);
  }

  async function complete(id: string) {
    const o = occs.find((x) => x.id === id);
    if (!o || o.done) return;
    setBusyId(id); setError(null);
    const { data, error } = await createClient().rpc("complete_occurrence", { occ: id });
    setBusyId(null);
    if (error) { setError(error.code === "42501" ? "This activity isn't assigned to you." : "Couldn't complete the activity. Please try again."); return; }
    setOccs((p) => p.map((x) => (x.id === id ? { ...x, done: true } : x)));
    const award = Number(data) || 0;
    if (award > 0) { const to = o.assignedId ?? myMemberId; setStars((p) => ({ ...p, [to]: (p[to] ?? 0) + award })); }
  }

  async function removeActivity(activityId: string) {
    setError(null);
    const { error } = await createClient().from("activities").update({ is_active: false }).eq("id", activityId); // soft delete keeps star history
    if (error) { setError("Couldn't delete the activity. Please try again."); return false; }
    setOccs((p) => p.filter((o) => o.activityId !== activityId));
    return true;
  }

  const name = (id: string | null) => members.find((m) => m.id === id)?.name;
  const dayItems = occs.filter((o) => jakartaDay(o.dueAt) === day);
  const activities: Activity[] = dayItems.map((o) => ({
    id: o.id, activityId: o.activityId, time: o.hasTime ? jakartaTime(o.dueAt) : "—", title: o.title, xp: o.reward, done: o.done,
    assignees: o.assignedId && name(o.assignedId) ? [initialOf(name(o.assignedId)!)] : [], repeat: o.rule ? frequencyBadge(o.rule).text : undefined,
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
      <TodayActivities target={<WeeklyTarget target={{ stars: total, goal, done: week.filter((o) => o.done).length, total: week.length, members: members.map((m) => ({ name: m.name, stars: stars[m.id] ?? 0 })) }} />} items={activities} onComplete={complete} busyId={busyId} canManage={canManage} onDelete={removeActivity} error={error} loading={loading} />
      <RoomGrid rooms={roomStats} />
    </>
  );
}
