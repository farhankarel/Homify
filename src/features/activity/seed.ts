import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Creates the suggested routine for each room from `activity_templates` (matched on room category).
 * Browser-side: call from event handlers only (uses the current time). Returns how many activities were created.
 */
export async function seedRoutines(supabase: SupabaseClient, householdId: string, rooms: { id: string; category: string | null; name: string }[]) {
  const { data: templates, error } = await supabase.from("activity_templates")
    .select("id, room_category, name, default_reward, recurrence_rule, default_time");
  if (error) throw new Error(error.message);
  const now = new Date();
  const rows = rooms.flatMap((room) =>
    (templates ?? []).filter((t) => t.room_category === (room.category ?? room.name)).map((t) => {
      const [h, m] = ((t.default_time as string | null) ?? "09:00").split(":").map(Number);
      return {
        household_id: householdId, room_id: room.id, template_id: t.id, title: t.name,
        start_at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m).toISOString(),
        recurrence_rule: t.recurrence_rule, reward_stars: t.default_reward, has_time: t.default_time != null,
      };
    }));
  if (rows.length) {
    const { error: e } = await supabase.from("activities").insert(rows);
    if (e) throw new Error(e.message);
  }
  return rows.length;
}
