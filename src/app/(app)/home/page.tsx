import { Suspense } from "react";
import { connection } from "next/server";
import { getActivityContext } from "@/features/activity/data";
import { jakartaDay } from "@/features/home/day";
import { getHomeExtras, getHomeLive } from "@/features/home/data";
import { HomeLive } from "@/features/home/components/home-live";
import { BrandHeader } from "@/components/layout/top-bar";
import { Fab } from "@/components/layout/fab";
import { ShoppingCard } from "@/features/home/components/shopping-card";
import { MealPreview } from "@/features/home/components/meal-preview";
import { InventorySummary } from "@/features/home/components/inventory-summary";
import { ArticlePreview } from "@/features/home/components/article-preview";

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
  await connection(); // today's date must be computed per request
  // Everything on Home is real data; sections without data show their empty state.
  const ctx = await getActivityContext();
  const now = new Date();
  // Independent queries run together (each round trip to the database costs time).
  const [live, extras] = await Promise.all([
    getHomeLive(ctx, now),
    getHomeExtras(ctx, jakartaDay(now)),
  ]);

  return (
    <>
      <BrandHeader location={ctx.householdName} />
      <main className="px-4 pt-2">
        <div className="flex flex-col gap-6">
          <HomeLive householdId={ctx.householdId} today={live.today} weekFrom={live.weekFrom} weekTo={live.weekTo} members={ctx.members} rooms={ctx.rooms} myMemberId={ctx.myMemberId}
            initial={live.initial} stars={live.stars} goal={live.goal} canManage={ctx.canManage} />
          <MealPreview meals={extras.meals} />
          <ShoppingCard count={extras.cart} />
          <InventorySummary inventory={extras.inventory} />
          <ArticlePreview articles={extras.articles} />
        </div>
      </main>
      <Fab label="Tambah" />
    </>
  );
}
