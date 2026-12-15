import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getActivityContext } from "@/features/activity/data";
import { DetailView } from "@/features/library/components/detail-view";
import { savedLabel } from "@/features/library/format";
import { getLibraryDetail, getLibraryItem, listFolders } from "@/features/library/data";
import { jakartaDay } from "@/features/home/day";

export default function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edit?: string }> }) {
  return <Suspense fallback={<main aria-busy className="px-4 pt-20"><div className="h-72 animate-pulse rounded-lg bg-sunken" /></main>}><Content params={params} searchParams={searchParams} /></Suspense>;
}

async function Content({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edit?: string }> }) {
  const { id } = await params;
  const { edit } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  await connection();
  const ctx = await getActivityContext();
  const item = await getLibraryItem(ctx, id);
  if (!item) notFound();
  const [detail, folders] = await Promise.all([getLibraryDetail(ctx, id), listFolders(ctx)]);
  return <DetailView item={item} detail={detail} folders={folders} saved={savedLabel(item.createdAt, jakartaDay(new Date()))} canManage={ctx.canManage} householdId={ctx.householdId} userId={ctx.userId} today={jakartaDay(new Date())} openEdit={edit === "1"} />;
}
