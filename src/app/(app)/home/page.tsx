import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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
    <main aria-busy className="flex flex-col gap-6 px-4 pt-20">
      {[40, 28, 56, 40].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}
    </main>
  );
}

async function HomeContent({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  await connection(); // time-dependent greeting/date must be computed per request
  const scenario = SCENARIOS.includes(state as HomeScenario) ? (state as HomeScenario) : "default";
  const data = getHomeData(scenario);

  // Real: signed-in user, their household and profile name. Everything else below is still mock data.
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/welcome");
  const [{ data: membership }, { data: profile }] = await Promise.all([
    supabase.from("household_members").select("household_id, households(name)").eq("user_id", auth.user.id).limit(1).maybeSingle(),
    supabase.from("profiles").select("name").eq("id", auth.user.id).maybeSingle(),
  ]);
  if (!membership) redirect("/setup");
  const household = membership.households as unknown as { name: string } | null;
  data.household = { greetingName: profile?.name || "there", location: household?.name ?? data.household.location };
  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Jakarta" }).format(now));

  return (
    <>
      <BrandHeader location={data.household.location} />
      <main className="px-4 pt-2">
        <div className="mb-5">
          <h1 className="text-xl leading-7 font-bold tracking-[-0.5px]">{greeting(hour)}, {data.household.greetingName}! 👋</h1>
          <p className="text-xs text-ink-2">Mari buat hari ini menyenangkan di rumah.</p>
        </div>
        <div className="flex flex-col gap-6">
          <WeeklyTarget target={data.target} />
          <DateSwitcher initialISO={now.toISOString()} />
          <TodayActivities key={scenario} initial={data.activities} unassigned={data.activitiesUnassigned} />
          <RoomGrid rooms={data.rooms} />
          <MealPreview meals={data.meals} />
          <InventorySummary inventory={data.inventory} grocery={data.grocery} />
          <ArticlePreview articles={data.articles} />
        </div>
      </main>
      <Fab href="/activity-plan" label="Add activity" />
    </>
  );
}
