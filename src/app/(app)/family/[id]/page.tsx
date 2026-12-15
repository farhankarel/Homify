import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CalendarDays, CircleCheck, Clock, Star, TrendingUp } from "lucide-react";
import { BackButton } from "@/components/layout/back-button";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/shared/badge";
import { ProgressBar } from "@/components/shared/progress-bar";
import { getActivityContext } from "@/features/activity/data";
import { initialOf } from "@/features/activity/types";
import { ActivityChart } from "@/features/family/components/activity-chart";
import { EditProfile } from "@/features/family/components/edit-profile";
import { getFamilyData } from "@/features/family/data";
import { ROLE_LABEL, ROLE_TONE } from "@/features/family/roles";
import { dailyBars, summarize, weeklyBars } from "@/features/family/stats";
import { addDays, jakartaDay, relativeDayTime } from "@/features/home/day";

const birthFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
const joinedFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", month: "long", year: "numeric" });

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-20">{[28, 24, 40].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const ctx = await getActivityContext();
  const m = ctx.members.find((x) => x.id === id);
  if (!m) notFound();
  const { data: childRow } = m.role === "child" ? await ctx.supabase.from("household_members").select("birth_date, gender, school_status, school_notes").eq("id", m.id).maybeSingle() : { data: null };
  const child = m.role === "child" ? { birthDate: (childRow?.birth_date as string | null) ?? null, gender: (childRow?.gender as string | null) ?? null, school: (childRow?.school_status as string | null) ?? null, notes: (childRow?.school_notes as string | null) ?? null } : undefined;
  const f = await getFamilyData(ctx, new Date());
  const mine = f.occ.filter((o) => o.assignedIds.includes(m.id));
  const week = summarize(mine, f.week, f.nowMs);
  const endOfToday = f.today;
  const history = mine.filter((o) => jakartaDay(o.dueAt) <= endOfToday && jakartaDay(o.dueAt) >= addDays(f.today, -7)).sort((a, b) => b.dueAt.localeCompare(a.dueAt)).slice(0, 8);
  const stats: [string, number, string][] = [["Assigned", week.total, "bg-canvas-alt"], ["Completed", week.done, "bg-mint/40 text-on-mint"], ["Pending", week.pending, "bg-peach/50 text-peach-strong"], ["Overdue", week.overdue, "bg-canvas-alt"]];

  return (
    <main className="px-4 pt-3 pb-6">
      <header className="relative flex h-10 items-center justify-between">
        <div className="flex items-center gap-1"><BackButton fallback="/family" /><h1 className="text-[17px] font-bold tracking-[-0.425px]">Member Progress</h1></div>
        {((ctx.canManage && m.role !== "owner") || m.isMe) && <EditProfile memberId={m.id} name={m.name} isMe={m.isMe} child={m.isMe ? undefined : child} />}
      </header>

      <section className="mt-3 flex items-center gap-4 rounded-lg bg-card p-4 shadow-card">
        <Avatar size="md" initials={initialOf(m.name)} className="size-16 text-2xl" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-lg font-bold">{m.name}</h2><Badge tone={ROLE_TONE[m.role]}>{ROLE_LABEL[m.role]}</Badge></div>
          <p className="mt-1 flex items-center gap-1 text-xs text-ink-2"><CalendarDays className="size-3.5" aria-hidden />Joined {joinedFmt.format(new Date(m.joinedAt))}</p>
        </div>
      </section>

      {child && (child.birthDate || child.gender || child.school || child.notes) && (
        <section aria-labelledby="child-h" className="mt-3 rounded-lg bg-card p-4 shadow-card">
          <h2 id="child-h" className="text-[15px] font-bold">Child Details</h2>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-[13px]">
            {child.birthDate && <div><dt className="text-[11px] text-ink-2">Date of Birth</dt><dd className="font-semibold">{birthFmt.format(new Date(`${child.birthDate}T00:00:00Z`))}</dd></div>}
            {child.gender && <div><dt className="text-[11px] text-ink-2">Gender</dt><dd className="font-semibold">{child.gender}</dd></div>}
            {child.school && <div><dt className="text-[11px] text-ink-2">School Status</dt><dd className="font-semibold">{child.school}</dd></div>}
            {child.notes && <div className="col-span-2"><dt className="text-[11px] text-ink-2">Schedule &amp; Extracurriculars</dt><dd className="font-semibold">{child.notes}</dd></div>}
          </dl>
        </section>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3">
        <section className="flex items-center gap-3 rounded-lg bg-card p-4 shadow-card"><span className="inline-flex size-10 items-center justify-center rounded-md bg-peach/60 text-peach-strong"><Star className="size-5 fill-current" aria-hidden /></span><div><p className="text-[11px] text-ink-2">Total Stars</p><p className="text-xl font-bold">{f.stars[m.id] ?? 0} ★</p></div></section>
        <section className="flex items-center gap-3 rounded-lg bg-card p-4 shadow-card"><span className="inline-flex size-10 items-center justify-center rounded-md bg-mint/40 text-brand"><TrendingUp className="size-5" aria-hidden /></span><div><p className="text-[11px] text-ink-2">Recent Stars</p><p className="text-sm leading-5 font-bold text-brand">+{f.starsToday[m.id] ?? 0} ★ today</p></div></section>
      </div>

      <section aria-labelledby="rate-h" className="mt-3 rounded-lg bg-card p-4 shadow-card">
        <p id="rate-h" className="text-xs text-ink-2">Completion Rate <span className="text-ink-3">(this week)</span></p>
        <div className="mt-1 flex items-center justify-between"><p className="text-2xl font-bold">{week.rate}%</p>{week.total > 0 && week.rate >= 70 && <Badge tone="mint" className="px-3 py-1">On Track</Badge>}</div>
        <ProgressBar className="mt-2" value={week.done} max={Math.max(week.total, 1)} label={`${m.name} completion rate this week`} />
        <dl className="mt-3 grid grid-cols-4 gap-2 text-center">
          {stats.map(([k, v, cls]) => <div key={k} className={`rounded-md p-2 ${cls}`}><dd className="text-lg font-bold">{v}</dd><dt className="text-[10px] font-semibold">{k}</dt></div>)}
        </dl>
      </section>

      <div className="mt-3"><ActivityChart weekly={dailyBars(mine, f.week.from)} monthly={weeklyBars(mine, f.week.from)} /></div>

      <section aria-labelledby="hist-h" className="mt-4">
        <h2 id="hist-h" className="text-[15px] font-bold">Activity History</h2>
        {history.length === 0 ? (
          <p className="mt-2 rounded-lg bg-card p-5 text-center text-sm text-ink-2 shadow-card">No activity yet. Assigned tasks will show up here.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-3">
            {history.map((o) => (
              <li key={o.id} className="flex items-center gap-3 rounded-lg bg-card p-3.5 shadow-card">
                <span className={`inline-flex size-10 items-center justify-center rounded-md ${o.done ? "bg-mint/40 text-brand" : "bg-peach/50 text-peach-strong"}`}>{o.done ? <CircleCheck className="size-5" aria-hidden /> : <Clock className="size-5" aria-hidden />}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{o.title}</p><p className="text-[11px] text-ink-2">{relativeDayTime(o.dueAt, f.today)}</p></div>
                <div className="flex flex-col items-end gap-1"><Badge tone={o.done ? "mint" : "peach"}>{o.done ? "Completed" : "Pending"}</Badge><span className="text-[10px] font-bold text-peach-strong">+{o.reward} ★</span></div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
