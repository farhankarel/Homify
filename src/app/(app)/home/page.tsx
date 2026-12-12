import { Suspense } from "react";
import { connection } from "next/server";
import { BrandHeader } from "@/components/layout/top-bar";
import { Fab } from "@/components/layout/fab";
import { getHomeData } from "@/features/home/mock";
import type { HomeScenario } from "@/features/home/types";
import { WeeklyTarget } from "@/features/home/components/weekly-target";
import { DateSwitcher } from "@/features/home/components/date-switcher";
import { TodayActivities } from "@/features/home/components/today-activities";
import { RoomGrid } from "@/features/home/components/room-grid";
import { MealPreview } from "@/features/home/components/meal-preview";
import { InventorySummary } from "@/features/home/components/inventory-summary";
import { ArticlePreview } from "@/features/home/components/article-preview";

const SCENARIOS: HomeScenario[] = ["default", "empty", "unassigned", "no-inventory", "no-meals"];

function greeting(h: number) {
  return h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 19 ? "Selamat sore" : "Selamat malam";
}

// Preview aid (mock only): /home?state=empty|unassigned|no-inventory|no-meals shows PRD 5.3 empty states.
export default function HomePage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}

function HomeSkeleton() {
  return (
    <main aria-busy className="mx-auto flex w-full max-w-[430px] flex-col gap-6 px-4 pt-20 lg:max-w-5xl lg:px-8">
      {[40, 28, 56, 40].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}
    </main>
  );
}

async function HomeContent({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  await connection(); // time-dependent greeting/date must be computed per request
  const scenario = SCENARIOS.includes(state as HomeScenario) ? (state as HomeScenario) : "default";
  const data = getHomeData(scenario);
  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Jakarta" }).format(now));

  return (
    <>
      <BrandHeader location={data.household.location} />
      <main className="mx-auto w-full max-w-[430px] px-4 pt-2 lg:max-w-5xl lg:px-8">
        <div className="mb-5">
          <h1 className="text-xl leading-7 font-bold tracking-[-0.5px]">{greeting(hour)}, {data.household.greetingName}! 👋</h1>
          <p className="text-xs text-ink-2">Mari buat hari ini menyenangkan di rumah.</p>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-8">
          <div className="flex min-w-0 flex-col gap-6">
            <WeeklyTarget target={data.target} />
            <DateSwitcher initialISO={now.toISOString()} />
            <TodayActivities key={scenario} initial={data.activities} unassigned={data.activitiesUnassigned} />
            <MealPreview meals={data.meals} />
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            <RoomGrid rooms={data.rooms} />
            <InventorySummary inventory={data.inventory} grocery={data.grocery} />
            <ArticlePreview articles={data.articles} />
          </div>
        </div>
      </main>
      <Fab href="/activity-plan" label="Add activity" />
    </>
  );
}
