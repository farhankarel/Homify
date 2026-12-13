import { Suspense } from "react";
import { connection } from "next/server";
import { getActivityContext } from "@/features/activity/data";
import { jakartaDay } from "@/features/home/day";
import { getHomeExtras, getHomeLive } from "@/features/home/data";
import { HomeLive } from "@/features/home/components/home-live";
import { BrandHeader } from "@/components/layout/top-bar";
import { Fab } from "@/components/layout/fab";
import { MealPreview } from "@/features/home/components/meal-preview";
import { InventorySummary } from "@/features/home/components/inventory-summary";
import { ArticlePreview } from "@/features/home/components/article-preview";

function greeting(h: number) {
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 19 ? "Selamat sore" : "Selamat malam";
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeSkeleton() {
  return (
    <main aria-busy className="flex flex-col gap-6 px-4 pt-20">
      {[40, 28, 56, 40].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}
    </main>
  );
}

async function HomeContent() {
  await connection(); // time-dependent greeting/date must be computed per request
  // Everything on Home is real data; sections without data show their empty state.
  const ctx = await getActivityContext();
  const now = new Date();
  // Independent queries run together (each round trip to the database costs time).
  const [{ data: profile }, live, extras] = await Promise.all([
    ctx.supabase.from("profiles").select("name").eq("id", ctx.userId).maybeSingle(),
    getHomeLive(ctx, now),
    getHomeExtras(ctx, jakartaDay(now)),
  ]);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Jakarta" }).format(now));

  return (
    <>
      <BrandHeader location={ctx.householdName} />
      <main className="px-4 pt-2">
        <div className="mb-5">
          <h1 className="text-xl leading-7 font-bold tracking-[-0.5px]">{greeting(hour)}, {profile?.name || "there"}! 👋</h1>
          <p className="text-xs text-ink-2">Mari buat hari ini menyenangkan di rumah.</p>
        </div>
        <div className="flex flex-col gap-6">
          <HomeLive today={live.today} weekFrom={live.weekFrom} weekTo={live.weekTo} members={ctx.members} rooms={ctx.rooms} myMemberId={ctx.myMemberId}
            initial={live.initial} stars={live.stars} goal={live.goal} />
          <MealPreview meals={extras.meals} />
          <InventorySummary inventory={extras.inventory} />
          <ArticlePreview articles={extras.articles} />
        </div>
      </main>
      <Fab href="/activity-plan" label="Add activity" />
    </>
  );
}
