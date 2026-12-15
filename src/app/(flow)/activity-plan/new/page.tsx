import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ActivityForm } from "@/features/activity/components/activity-form";
import { getActivityContext, getFormOptions } from "@/features/activity/data";

export default function Page({ searchParams }: { searchParams: Promise<{ room?: string; content?: string; title?: string; note?: string }> }) {
  return <Suspense fallback={<main aria-busy className="px-4 pt-24"><div className="h-64 animate-pulse rounded-xl bg-sunken" /></main>}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }: { searchParams: Promise<{ room?: string; content?: string; title?: string; note?: string }> }) {
  const { room, content, title, note } = await searchParams;
  await connection(); // default start time = next full hour, computed per request
  const ctx = await getActivityContext();
  if (!ctx.canManage) redirect("/activity-plan");
  const { inventory, library } = await getFormOptions(ctx);
  const next = new Date(); next.setMinutes(0, 0, 0); next.setHours(next.getHours() + 1);
  return (
    <ActivityForm mode="new" householdId={ctx.householdId} userId={ctx.userId} rooms={ctx.rooms} members={ctx.members} inventory={inventory} library={library}
      initial={{ title: (title ?? "").slice(0, 120), note: (note ?? "").slice(0, 500), roomId: ctx.rooms.find((r) => r.id === room)?.id ?? ctx.rooms[0]?.id ?? null, startISO: next.toISOString(), rule: null, assignedIds: [], inventoryIds: [], link: library.some((c) => c.id === content) ? { kind: "library", id: content! } : null, reward: 3 }} />
  );
}
