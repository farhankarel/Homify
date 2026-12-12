import "server-only";
import type { getActivityContext } from "@/features/activity/data";
import { addDays, jakartaDay, weekRange } from "@/features/home/day";
import { loadOccurrences } from "@/features/home/occurrences";

/** Household progress data for the Family screens: the last four weeks of occurrences, star totals and the invite code. */
export async function getFamilyData(ctx: Awaited<ReturnType<typeof getActivityContext>>, now: Date) {
  const today = jakartaDay(now);
  const week = weekRange(today);
  const [occ, { data: tx }, { data: hh }] = await Promise.all([
    loadOccurrences(ctx.supabase, addDays(week.from, -21), week.to),
    ctx.supabase.from("star_transactions").select("member_id, amount, created_at").eq("household_id", ctx.householdId),
    ctx.supabase.from("households").select("name, invite_code").eq("id", ctx.householdId).single(),
  ]);
  const stars: Record<string, number> = {}; const starsToday: Record<string, number> = {};
  for (const t of tx ?? []) {
    stars[t.member_id] = (stars[t.member_id] ?? 0) + t.amount;
    if (jakartaDay(t.created_at) === today) starsToday[t.member_id] = (starsToday[t.member_id] ?? 0) + t.amount;
  }
  return { today, week, nowMs: now.getTime(), occ, stars, starsToday, name: (hh?.name as string) ?? ctx.householdName, inviteCode: (hh?.invite_code as string) ?? "" };
}
