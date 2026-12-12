import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen } from "@/components/layout/screen";
import { getActivityContext } from "@/features/activity/data";
import { InvitePanel } from "@/features/family/components/invite-panel";

export default function Page() {
  return <Suspense fallback={<Screen tone="alt"><FlowTopBar title="Invite Family Member" /><main aria-busy className="px-4 pt-6"><div className="h-64 animate-pulse rounded-lg bg-sunken" /></main></Screen>}><Content /></Suspense>;
}

async function Content() {
  const ctx = await getActivityContext();
  if (!ctx.canManage) redirect("/family");
  const { data: hh } = await ctx.supabase.from("households").select("name, invite_code").eq("id", ctx.householdId).single();
  return (
    <Screen tone="alt">
      <FlowTopBar title="Invite Family Member" />
      <main className="flex flex-col gap-4 px-4 pt-4 pb-8">
        <section className="flex flex-col items-center gap-2 rounded-lg bg-card p-5 text-center shadow-card">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-lavender text-on-lavender"><Users className="size-8" aria-hidden /></span>
          <h2 className="text-xl font-bold tracking-[-0.5px]">Invite to {hh?.name ?? ctx.householdName}</h2>
          <p className="text-sm text-ink-2">Family members can share daily tasks, plan meals together, and earn stars as a team.</p>
        </section>
        <InvitePanel householdId={ctx.householdId} name={hh?.name ?? ctx.householdName} code={hh?.invite_code ?? ""} isOwner={ctx.isOwner} />
      </main>
    </Screen>
  );
}
