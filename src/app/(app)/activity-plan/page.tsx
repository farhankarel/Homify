import { Suspense } from "react";
import { connection } from "next/server";
import { PlanView } from "@/features/activity/components/plan-view";
import { getActivityContext, listActivities, listCatalogAdded } from "@/features/activity/data";
import { listExplore } from "@/features/activity/explore";
import { jakartaDay, viewRange, type CalendarView } from "@/features/home/day";
import { loadOccurrences } from "@/features/home/occurrences";

export default function Page({ searchParams }: { searchParams: Promise<{ room?: string; date?: string; view?: string; add?: string }> }) {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-24">{[20, 12, 16, 16, 16].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: Promise<{ room?: string; date?: string; view?: string; add?: string }> }) {
  await connection(); // "today" is per request
  const { room, date, view: viewParam, add } = await searchParams;
  const ctx = await getActivityContext();
  const today = jakartaDay(new Date());
  // Shared WhatsApp links carry ?date=YYYY-MM-DD&view=day|week|month
  const day = date && /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) ? date : today;
  const view: CalendarView = viewParam === "week" || viewParam === "month" ? viewParam : "day";
  const { from, to } = viewRange(view, day);
  const [activities, initial, added, explore] = await Promise.all([listActivities(ctx), loadOccurrences(ctx.supabase, from, to), listCatalogAdded(ctx), listExplore(ctx.supabase)]);
  return (
    <>
      <PlanView key={add ?? "plan"} existing={activities.map((a) => ({ id: a.id, title: a.title, roomId: a.roomId }))} added={added} explore={explore} addParam={add} householdId={ctx.householdId} rooms={ctx.rooms} members={ctx.members} today={today} initialDay={day} initialView={view} initial={initial} totalActivities={activities.length} canManage={ctx.canManage} initialRoomId={room} />
    </>
  );
}
