import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, CalendarClock, ChevronRight, Package, PenLine, Repeat, Star, StickyNote, UsersRound, X } from "lucide-react";
import { ActivityTimer } from "@/features/activity/components/activity-timer";
import { Avatar } from "@/components/shared/avatar";
import { Badge } from "@/components/shared/badge";
import { getActivity, getActivityContext } from "@/features/activity/data";
import { exploreForTopic } from "@/features/activity/explore";
import { packageByKey } from "@/features/activity/catalog";
import { frequencyBadge } from "@/features/activity/recurrence";
import { initialOf } from "@/features/activity/types";
import { dayLabel, jakartaDay, jakartaTime } from "@/features/home/day";
import { stockOf } from "@/features/inventory/types";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<main aria-busy className="px-4 pt-24"><div className="h-64 animate-pulse rounded-xl bg-sunken" /></main>}><Content params={params} /></Suspense>;
}

const card = "rounded-xl bg-card p-4 shadow-card";

/** Read-only view of one activity (schedule, assignees, linked inventory and articles). Editing happens at /activity-plan/[id]/edit. */
async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const ctx = await getActivityContext();
  const found = await getActivity(ctx, id);
  if (!found) notFound();
  const { activity: a } = found;
  const topic = packageByKey(found.catalogKey)?.topic ?? null;
  const [inv, own, explore, logsRes] = await Promise.all([
    found.inventoryIds.length ? ctx.supabase.from("inventory_items").select("id, name, quantity, unit, minimum_stock").in("id", found.inventoryIds).order("name") : Promise.resolve({ data: [] }),
    found.contentId ? ctx.supabase.from("contents").select("id, title, platform").eq("id", found.contentId).maybeSingle() : Promise.resolve({ data: null }),
    exploreForTopic(ctx.supabase, topic),
    ctx.supabase.from("activity_time_logs").select("id, member_id, started_at, duration_seconds").eq("activity_id", id).order("created_at", { ascending: false }).limit(30),
  ]);
  const logs = (logsRes.data ?? []) as { id: string; member_id: string | null; started_at: string; duration_seconds: number }[];
  const avg = logs.length ? Math.round(logs.reduce((n, l) => n + l.duration_seconds, 0) / logs.length) : 0;
  const dur = (s: number) => (s < 60 ? `${s} dtk` : s < 3600 ? `${Math.round(s / 60)} mnt` : `${Math.floor(s / 3600)} j ${Math.round((s % 3600) / 60)} mnt`);
  const room = ctx.rooms.find((r) => r.id === a.roomId);
  const people = a.assignedIds.flatMap((i) => ctx.members.find((m) => m.id === i) ?? []);
  const freq = frequencyBadge(a.rule);
  const items = (inv.data ?? []) as { id: string; name: string; quantity: number; unit: string | null; minimum_stock: number }[];

  return (
    <div className="flex min-h-dvh flex-col bg-canvas-alt pb-10">
      <header className="flex items-center gap-3 px-4 pt-4">
        <Link href="/activity-plan" aria-label="Tutup" className="inline-flex size-11 items-center justify-center rounded-full bg-card shadow-card"><X className="size-5" aria-hidden /></Link>
        <h1 className="flex-1 text-[17px] font-bold tracking-[-0.425px]">Detail Aktivitas</h1>
        {ctx.canManage && <Link href={`/activity-plan/${id}/edit`} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13px] font-bold text-white"><PenLine className="size-4" aria-hidden />Edit</Link>}
      </header>

      <main className="flex flex-col gap-3 px-4 pt-5">
        <section className={card}>
          <h2 className="text-xl leading-7 font-bold tracking-[-0.4px]">{a.title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {room && <Badge tone="mint">{room.name}</Badge>}
            <Badge tone={freq.tone}>{freq.text}</Badge>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-pill-peach px-2.5 py-[3px] text-[11px] font-medium text-pill-orange">+{a.reward}<Star className="size-2.5 fill-current" aria-label="bintang" /></span>
          </div>
          <dl className="mt-4 flex flex-col gap-3 text-[13px]">
            <div className="flex items-center gap-3"><CalendarClock className="size-[18px] shrink-0 text-ink-2" aria-hidden /><dt className="sr-only">Mulai</dt><dd>{dayLabel(jakartaDay(a.startAt))}{a.hasTime && ` · ${jakartaTime(a.startAt)}`}</dd></div>
            <div className="flex items-center gap-3"><Repeat className="size-[18px] shrink-0 text-ink-2" aria-hidden /><dt className="sr-only">Ulangi</dt><dd>{freq.text}</dd></div>
            <div className="flex items-center gap-3"><UsersRound className="size-[18px] shrink-0 text-ink-2" aria-hidden /><dt className="sr-only">Ditugaskan ke</dt>
              <dd className="flex flex-wrap items-center gap-2">{people.length === 0 ? <span className="text-ink-3">Belum ditugaskan</span> : people.map((m) => <span key={m.id} className="inline-flex items-center gap-1.5"><Avatar initials={initialOf(m.name)} tinted />{m.name}</span>)}</dd></div>
            {a.note && <div className="flex items-start gap-3"><StickyNote className="mt-0.5 size-[18px] shrink-0 text-ink-2" aria-hidden /><dt className="sr-only">Catatan</dt><dd>{a.note}</dd></div>}
          </dl>
        </section>

        <ActivityTimer activityId={id} householdId={ctx.householdId} memberId={ctx.myMemberId} title={a.title} />
        {logs.length > 0 && (
          <section className={card} aria-labelledby="log-h">
            <div className="flex items-baseline justify-between"><h2 id="log-h" className="text-[15px] font-bold">Riwayat durasi</h2><span className="text-[11px] text-ink-2">{logs.length}x · rata-rata {dur(avg)}</span></div>
            <ul className="mt-3 flex flex-col gap-2">
              {logs.slice(0, 5).map((l) => (
                <li key={l.id} className="flex items-center gap-3 rounded-lg bg-canvas-alt px-3 py-2.5 text-[13px]">
                  <span className="min-w-0 flex-1 truncate font-semibold">{ctx.members.find((m) => m.id === l.member_id)?.name ?? "Anggota"}</span>
                  <span className="text-[11px] text-ink-2">{dayLabel(jakartaDay(l.started_at))}</span>
                  <span className="font-bold tabular-nums">{dur(l.duration_seconds)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={card} aria-labelledby="inv-h">
          <h2 id="inv-h" className="flex items-center gap-2 text-[15px] font-bold"><Package className="size-[18px]" aria-hidden />Inventaris terkait</h2>
          {items.length === 0 ? <p className="mt-2 text-[13px] text-ink-3">Belum ada inventaris terhubung.{ctx.canManage && " Tambahkan lewat Edit."}</p> : (
            <ul className="mt-3 flex flex-col gap-2">
              {items.map((i) => { const s = stockOf({ quantity: Number(i.quantity), minimum: Number(i.minimum_stock) }); return (
                <li key={i.id}><Link href="/inventory" className="flex items-center gap-3 rounded-lg bg-canvas-alt px-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{i.name}</span>
                  <span className="text-[11px] text-ink-2">{Number(i.quantity)} {i.unit ?? ""}</span>
                  {s !== "in_stock" && <Badge tone="peach">{s === "out" ? "Habis" : "Menipis"}</Badge>}
                </Link></li>
              ); })}
            </ul>
          )}
        </section>

        <section className={card} aria-labelledby="art-h">
          <h2 id="art-h" className="flex items-center gap-2 text-[15px] font-bold"><BookOpen className="size-[18px]" aria-hidden />Artikel terkait</h2>
          {explore.length === 0 && !own.data ? <p className="mt-2 text-[13px] text-ink-3">Belum ada artikel terkait.{ctx.canManage && " Lampirkan lewat Edit."}</p> : (
            <ul className="mt-3 flex flex-col gap-2">
              {own.data && <li><Link href={`/articles/${(own.data as { id: string }).id}`} className="flex items-center gap-3 rounded-lg bg-canvas-alt px-3 py-2.5"><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{(own.data as { title: string }).title}</span><span className="block text-[11px] text-ink-2">Library saya</span></span><ChevronRight className="size-4 text-ink-2" aria-hidden /></Link></li>}
              {explore.map((e) => (
                <li key={e.slug}><Link href={`/articles/explore/${e.slug}`} className="flex items-center gap-3 rounded-lg bg-canvas-alt px-3 py-2.5"><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{e.title}</span><span className="block text-[11px] text-ink-2">Explore · {e.readMinutes} menit baca</span></span><ChevronRight className="size-4 text-ink-2" aria-hidden /></Link></li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
