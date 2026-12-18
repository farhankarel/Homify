import { Suspense } from "react";
import { connection } from "next/server";
import { getActivityContext } from "@/features/activity/data";
import { listExplore } from "@/features/activity/explore";
import { LibraryView } from "@/features/library/components/library-view";
import { listFolders, listLibrary } from "@/features/library/data";
import { jakartaDay } from "@/features/home/day";

export default function Page({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-20">{[12, 32, 24, 24].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const { add } = await searchParams;
  await connection(); // "Saved today / yesterday" labels depend on the current day
  const ctx = await getActivityContext();
  const [items, folders, explore] = await Promise.all([listLibrary(ctx), listFolders(ctx), listExplore(ctx.supabase)]);
  return <LibraryView householdId={ctx.householdId} userId={ctx.userId} initial={items} folders={folders} today={jakartaDay(new Date())} canManage={ctx.canManage} openNew={add === "1"} explore={explore} />;
}
