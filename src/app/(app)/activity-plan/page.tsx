import { Suspense } from "react";
import { BrandHeader } from "@/components/layout/top-bar";
import { PlanView } from "@/features/activity/components/plan-view";
import { getActivityContext, listActivities } from "@/features/activity/data";

export default function Page({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-24">{[20, 12, 16, 16, 16].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
  const { room } = await searchParams;
  const ctx = await getActivityContext();
  const activities = await listActivities(ctx);
  return (
    <>
      <BrandHeader location={ctx.householdName} />
      <PlanView householdId={ctx.householdId} rooms={ctx.rooms} members={ctx.members} activities={activities} canManage={ctx.canManage} initialRoomId={room} />
    </>
  );
}
