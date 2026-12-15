import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, dayStartISO } from "./day";

export type Occurrence = {
  id: string; activityId: string; dueAt: string; done: boolean; assignedIds: string[]; title: string; reward: number;
  rule: string | null; hasTime: boolean; roomId: string | null;
};

type Raw = {
  id: string; activity_id: string; due_at: string; status: string; assigned_member_id: string | null;
  activities: { title: string; reward_stars: number; recurrence_rule: string | null; has_time: boolean; assigned_member_ids: string[] | null; room_id: string | null };
};

/** Materialises occurrences for [from, to] (YYYY-MM-DD, Jakarta days; idempotent) and returns them. Works with the server or browser client. */
export async function loadOccurrences(supabase: SupabaseClient, from: string, to: string): Promise<Occurrence[]> {
  const ensured = await supabase.rpc("ensure_occurrences", { p_from: from, p_to: to });
  if (ensured.error) throw new Error(ensured.error.message);
  const { data, error } = await supabase.from("activity_occurrences")
    .select("id, activity_id, due_at, status, assigned_member_id, activities!inner(title, reward_stars, recurrence_rule, has_time, assigned_member_ids, room_id)")
    .eq("activities.is_active", true).gte("due_at", dayStartISO(from)).lt("due_at", dayStartISO(addDays(to, 1))).order("due_at");
  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as Raw[]).map((o) => ({
    id: o.id, activityId: o.activity_id, dueAt: o.due_at, done: o.status === "completed", assignedIds: o.assigned_member_id ? [o.assigned_member_id] : (o.activities.assigned_member_ids ?? []),
    title: o.activities.title, reward: o.activities.reward_stars, rule: o.activities.recurrence_rule, hasTime: o.activities.has_time, roomId: o.activities.room_id,
  }));
}
