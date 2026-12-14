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

const MEAL_LABEL = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" } as const;
const MEAL_ORDER = ["breakfast", "lunch", "dinner", "snack"];
const TAG_TONES = ["peach", "periwinkle", "brand"] as const;

/** Home sections beyond routines: inventory snapshot, today's meals and saved library items (all real; empty until the household adds data). */
export async function getHomeExtras(ctx: Awaited<ReturnType<typeof getActivityContext>>, today: string) {
  const [{ data: inv }, { data: meals }, { data: contents }, { count: cart }] = await Promise.all([
    ctx.supabase.from("inventory_items").select("name, quantity, minimum_stock").eq("household_id", ctx.householdId),
    ctx.supabase.from("meals").select("id, meal_type, title").eq("household_id", ctx.householdId).eq("date", today),
    ctx.supabase.from("contents").select("id, title, category, platform").eq("household_id", ctx.householdId).order("created_at", { ascending: false }).limit(6),
    ctx.supabase.from("grocery_items").select("id", { count: "exact", head: true }).eq("household_id", ctx.householdId).eq("is_purchased", false),
  ]);
  const rows = inv ?? [];
  const status = (r: { quantity: number | string; minimum_stock: number | string }) => (Number(r.quantity) <= 0 ? "out" : Number(r.quantity) <= Number(r.minimum_stock) ? "low" : "ok");
  const alerts = rows.filter((r) => status(r) !== "ok").sort((a, b) => Number(status(a) === "low") - Number(status(b) === "low")).slice(0, 6)
    .map((r) => ({ name: r.name as string, status: status(r) as "low" | "out" }));
  return {
    cart: cart ?? 0,
    inventory: rows.length === 0 ? null : { items: rows.length, low: rows.filter((r) => status(r) === "low").length, out: rows.filter((r) => status(r) === "out").length, alerts },
    meals: [...(meals ?? [])].sort((a, b) => MEAL_ORDER.indexOf(a.meal_type) - MEAL_ORDER.indexOf(b.meal_type))
      .map((m) => ({ id: m.id as string, type: MEAL_LABEL[m.meal_type as keyof typeof MEAL_LABEL], title: m.title as string })),
    articles: (contents ?? []).map((c, i) => ({ id: c.id as string, tag: (c.category ?? c.platform ?? "Saved") as string, tagTone: TAG_TONES[i % TAG_TONES.length], title: c.title as string })),
  };
}
