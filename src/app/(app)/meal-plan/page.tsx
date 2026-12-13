import { Suspense } from "react";
import { connection } from "next/server";
import { getActivityContext } from "@/features/activity/data";
import { MealView } from "@/features/meal/components/meal-view";
import { getMealPlan } from "@/features/meal/data";
import { jakartaDay, weekRange } from "@/features/home/day";

export default function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-20">{[16, 16, 40, 24].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  await connection(); // "today" depends on the current time
  const { d } = await searchParams;
  const today = jakartaDay(new Date());
  const selected = d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : today;
  const { from, to } = weekRange(selected);
  const ctx = await getActivityContext();
  const plan = await getMealPlan(ctx, from, to);
  return <MealView householdId={ctx.householdId} week={from} selected={selected} today={today} meals={plan.meals} recipes={plan.recipes} hasInventory={plan.hasInventory} canManage={ctx.canManage} />;
}
