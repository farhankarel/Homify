import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { ActivityForm } from "@/features/activity/components/activity-form";
import { getActivity, getActivityContext, getFormOptions } from "@/features/activity/data";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main aria-busy className="px-4 pt-24"><div className="h-64 animate-pulse rounded-xl bg-sunken" /></main>}><Content params={params} /></Suspense>;
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const ctx = await getActivityContext();
  if (!ctx.canManage) redirect(`/activity-plan/${id}`);
  const found = await getActivity(ctx, id);
  if (!found) notFound();
  const { inventory, library } = await getFormOptions(ctx);
  const { activity: a } = found;
  return (
    <ActivityForm mode="edit" householdId={ctx.householdId} userId={ctx.userId} rooms={ctx.rooms} members={ctx.members} inventory={inventory} library={library}
      initial={{ id: a.id, title: a.title, note: a.note ?? "", roomId: a.roomId, startISO: a.startAt, rule: a.rule, assignedIds: a.assignedIds, inventoryIds: found.inventoryIds, link: found.contentId ? { kind: "library", id: found.contentId } : null, reward: a.reward }} />
  );
}
