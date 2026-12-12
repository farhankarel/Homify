import "server-only";
import { getActivityContext } from "@/features/activity/data";
import { jakartaDay, dayStartISO, weekRange, addDays } from "./day";
import { loadOccurrences } from "./occurrences";

const DEFAULT_WEEKLY_GOAL = 50; // until a "set weekly goal" UI exists (weekly_goals row overrides it)

/** Real Home data: this week's occurrences (materialised on demand), star totals per member and the weekly goal. */
export async function getHomeLive(ctx: Awaited<ReturnType<typeof getActivityContext>>, now: Date) {
  const today = jakartaDay(now);
  const { from, to } = weekRange(today);
  const [initial, { data: tx }, { data: goalRow }] = await Promise.all([
    loadOccurrences(ctx.supabase, from, to),
    ctx.supabase.from("star_transactions").select("member_id, amount").eq("household_id", ctx.householdId).gte("created_at", dayStartISO(from)).lt("created_at", dayStartISO(addDays(to, 1))),
    ctx.supabase.from("weekly_goals").select("target_stars").eq("household_id", ctx.householdId).eq("week_start", from).maybeSingle(),
  ]);
  const stars: Record<string, number> = {};
  for (const t of tx ?? []) stars[t.member_id] = (stars[t.member_id] ?? 0) + t.amount;
  return { today, weekFrom: from, weekTo: to, initial, stars, goal: goalRow?.target_stars ?? DEFAULT_WEEKLY_GOAL };
}
