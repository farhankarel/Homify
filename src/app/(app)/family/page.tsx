import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ChevronRight, Home, Star, UserPlus, UsersRound } from "lucide-react";
import { BackButton } from "@/components/layout/back-button";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/shared/badge";
import { ProgressBar } from "@/components/shared/progress-bar";
import { getActivityContext } from "@/features/activity/data";
import { initialOf } from "@/features/activity/types";
import { FamilySettings, RenameFamily } from "@/features/family/components/family-manage";
import { AddMember } from "@/features/family/components/add-member";
import { InviteCompact } from "@/features/family/components/invite-panel";
import { getFamilyData } from "@/features/family/data";
import { ROLE_LABEL, ROLE_TONE } from "@/features/family/roles";
import { summarize } from "@/features/family/stats";

export default function Page() {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-20">{[40, 36, 48].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  await connection(); // "this week" depends on the current time
  const ctx = await getActivityContext();
  const f = await getFamilyData(ctx, new Date());
  const week = summarize(f.occ, f.week, f.nowMs);
  const totalStars = ctx.members.reduce((n, m) => n + (f.stars[m.id] ?? 0), 0);
  const memberCount = ctx.members.length;

  return (
    <main className="px-4 pt-3 pb-6">
      <header className="relative flex h-10 items-center">
        <BackButton fallback="/home" />
        <h1 className="absolute inset-x-12 text-center text-[17px] font-bold tracking-[-0.425px]">Family</h1>
      </header>

      <section className="mt-3 flex flex-col items-center gap-3 rounded-lg bg-card p-5 shadow-card">
        <span className="inline-flex size-24 items-center justify-center rounded-full bg-lavender text-on-lavender ring-4 ring-mint/60"><Home className="size-10" aria-hidden /></span>
        <h2 className="text-xl font-bold tracking-[-0.5px]">{f.name}</h2>
        <Badge tone="mint" className="gap-1 py-1"><UsersRound className="size-3" aria-hidden />{memberCount} Family {memberCount === 1 ? "Member" : "Members"}</Badge>
        <div className="mt-1 grid w-full grid-cols-2 gap-2">
          {ctx.isOwner && <RenameFamily householdId={ctx.householdId} name={f.name} className="inline-flex items-center justify-center gap-2 rounded-full bg-sunken px-4 py-2.5 text-[13px] font-bold">Edit Family</RenameFamily>}
          {ctx.canManage && <Link href="/family/invite" className={`inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[13px] font-bold text-white shadow-float ${ctx.isOwner ? "" : "col-span-2"}`}><UserPlus className="size-4" aria-hidden />Invite Member</Link>}
        </div>
      </section>

      <section aria-labelledby="prog-h" className="mt-4 rounded-lg bg-card p-4 shadow-card">
        <div className="flex items-center justify-between"><h2 id="prog-h" className="text-[15px] font-bold">Family Progress</h2><span className="inline-flex items-center gap-1 rounded-full bg-peach px-2.5 py-0.5 text-[11px] font-bold text-on-peach">{totalStars} Stars <Star className="size-3 fill-current" aria-hidden /></span></div>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[["Total", week.total, "Activities"], ["Completed", week.done, "Activities"], ["Rate", `${week.rate}%`, "This Week"]].map(([k, v, s]) => (
            <div key={k as string} className="rounded-md bg-canvas-alt p-2.5"><dt className="text-[11px] text-ink-2">{k}</dt><dd className="text-xl font-bold">{v}</dd><dd className="text-[10px] text-ink-2">{s}</dd></div>
          ))}
        </dl>
        <div className="mt-3 flex items-center justify-between text-[11px] font-semibold"><span>Overall Completion Rate</span><span className="text-brand">{week.rate}%</span></div>
        <ProgressBar className="mt-1.5" value={week.done} max={Math.max(week.total, 1)} label="Overall completion rate this week" />
      </section>

      <section aria-labelledby="mem-h" className="mt-4">
        <div className="flex items-baseline justify-between"><h2 id="mem-h" className="text-[15px] font-bold">Family Members</h2><span className="text-[11px] text-ink-2">Tap to view profile</span></div>
        <ul className="mt-2 flex flex-col gap-3">
          {ctx.members.map((m) => {
            const s = summarize(f.occ.filter((o) => o.assignedIds.includes(m.id)), f.week, f.nowMs);
            return (
              <li key={m.id}>
                <Link href={`/family/${m.id}`} className="flex items-center gap-3 rounded-lg bg-card p-3.5 shadow-card">
                  <Avatar size="md" initials={initialOf(m.name)} className="size-12 text-base" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><span className="truncate text-sm font-bold">{m.name}</span><Badge tone={ROLE_TONE[m.role]}>{ROLE_LABEL[m.role]}</Badge><span className="ml-auto inline-flex items-center gap-0.5 text-xs font-bold text-peach-strong">{f.stars[m.id] ?? 0}<Star className="size-3 fill-current" aria-hidden /></span></div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-ink-2"><span>{s.done}/{s.total} activities completed</span><span className="font-semibold text-brand">{s.rate}%</span></div>
                    <ProgressBar className="mt-1" value={s.done} max={Math.max(s.total, 1)} label={`${m.name} completion this week`} />
                  </div>
                  <ChevronRight className="size-4 text-ink-3" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
        {ctx.canManage && <AddMember householdId={ctx.householdId} />}
      </section>

      {ctx.canManage && <div className="mt-4"><InviteCompact code={f.inviteCode} /></div>}
      <div className="mt-4"><FamilySettings householdId={ctx.householdId} name={f.name} isOwner={ctx.isOwner} canManage={ctx.canManage} members={ctx.members} myMemberId={ctx.myMemberId} /></div>
    </main>
  );
}
