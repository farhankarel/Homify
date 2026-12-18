import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, X } from "lucide-react";
import { getActivityContext } from "@/features/activity/data";
import { getExplore } from "@/features/activity/explore";
import { PACKAGES } from "@/features/activity/catalog";
import { categoryOf } from "@/features/library/options";

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<main aria-busy className="px-4 pt-24"><div className="h-64 animate-pulse rounded-xl bg-sunken" /></main>}><Content params={params} /></Suspense>;
}

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) notFound();
  const ctx = await getActivityContext();
  const a = await getExplore(ctx.supabase, slug);
  if (!a) notFound();
  const Icon = categoryOf(a.category)?.icon;
  const related = PACKAGES.filter((p) => a.topics.includes(p.topic));
  return (
    <div className="flex min-h-dvh flex-col bg-canvas-alt pb-10">
      <header className="flex items-center gap-3 px-4 pt-4">
        <Link href="/articles" aria-label="Tutup" className="inline-flex size-11 items-center justify-center rounded-full bg-card shadow-card"><X className="size-5" aria-hidden /></Link>
        <h1 className="flex-1 text-[17px] font-bold tracking-[-0.425px]">Explore</h1>
      </header>
      <main className="px-4 pt-5">
        <article className="rounded-xl bg-card p-5 shadow-card">
          <p className="flex items-center gap-2 text-[11px] font-bold text-brand">{Icon && <Icon className="size-3.5" aria-hidden />}{a.category}<span className="inline-flex items-center gap-1 font-medium text-ink-2"><Clock className="size-3" aria-hidden />{a.readMinutes} menit baca</span></p>
          <h2 className="mt-2 text-xl leading-7 font-bold tracking-[-0.4px]">{a.title}</h2>
          <p className="mt-3 text-sm leading-6 text-ink-2">{a.intro}</p>
          <ol className="mt-4 flex flex-col gap-3">
            {a.steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-sm leading-6"><span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-mint/60 text-xs font-bold text-on-mint">{i + 1}</span><span>{s}</span></li>
            ))}
          </ol>
        </article>
        {related.length > 0 && (
          <section className="mt-4 rounded-xl bg-card p-4 shadow-card">
            <h3 className="text-[15px] font-bold">Aktivitas terkait</h3>
            <p className="mt-1 text-xs text-ink-2">Pilih dari katalog aktivitas supaya artikel ini otomatis tersambung.</p>
            <ul className="mt-3 flex flex-wrap gap-2">{related.map((p) => <li key={p.key} className="rounded-full bg-canvas-alt px-3 py-1 text-xs font-semibold">{p.title}</li>)}</ul>
            {ctx.canManage && <Link href="/activity-plan?add=1" className="mt-3 inline-flex h-9 items-center rounded-full bg-mint/60 px-4 text-xs font-bold text-on-mint">Buka katalog aktivitas</Link>}
          </section>
        )}
      </main>
    </div>
  );
}
