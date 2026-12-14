import { Suspense } from "react";
import { connection } from "next/server";
import { BrandHeader } from "@/components/layout/top-bar";
import { PlanView } from "@/features/activity/components/plan-view";
import { getActivityContext, listActivities } from "@/features/activity/data";
import { jakartaDay } from "@/features/home/day";
import { loadOccurrences } from "@/features/home/occurrences";

export default function Page({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-24">{[20, 12, 16, 16, 16].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
  await connection(); // "today" is per request
  const { room } = await searchParams;
  const ctx = await getActivityContext();
  const today = jakartaDay(new Date());
  const [activities, initial] = await Promise.all([listActivities(ctx), loadOccurrences(ctx.supabase, today, today)]);
  return (
    <>
      <BrandHeader location={ctx.householdName} />
      <PlanView householdId={ctx.householdId} rooms={ctx.rooms} members={ctx.members} today={today} initial={initial} totalActivities={activities.length} canManage={ctx.canManage} initialRoomId={room} />
    </>
  );
}
