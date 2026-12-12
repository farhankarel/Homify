import { UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/section-header";
import { cn } from "@/lib/utils/cn";
import { EmptyCard } from "./empty-card";
import type { Meal } from "../types";

const label: Record<Meal["type"], string> = { Breakfast: "text-peach-strong", Lunch: "text-brand", Dinner: "text-on-teal" };
const photo: Record<Meal["type"], string> = { Breakfast: "from-peach to-peach/40", Lunch: "from-mint/60 to-mint/20", Dinner: "from-teal/60 to-teal/20" };

export function MealPreview({ meals }: { meals: Meal[] }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Today's Meals" aside={meals.length ? `${meals.length} planned` : undefined} />
      {meals.length === 0 ? (
        <EmptyCard icon={<UtensilsCrossed className="size-8" />} title="Belum ada rencana makan" body="Susun menu hari ini atau minggu ini agar bahan yang kurang masuk ke daftar belanja." cta="Buat Meal Plan" href="/meal-plan" />
      ) : (
        <>
          <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
            {meals.map((m) => (
              <li key={m.id} className="w-44 shrink-0 snap-start overflow-hidden rounded-lg bg-card shadow-xs lg:w-auto">
                {/* Photo placeholder: Figma image assets not downloadable here; swap for real images. */}
                <div className={cn("relative h-28 bg-gradient-to-br", photo[m.type])}>
                  <span className="absolute top-2 left-2 rounded-full bg-canvas-alt/90 px-2 py-0.5 text-[11px] font-bold tracking-[0.44px] backdrop-blur-sm">{m.time}</span>
                </div>
                <div className="p-2">
                  <p className={cn("text-[11px] font-bold", label[m.type])}>{m.type}</p>
                  <p className="text-sm leading-5 font-semibold">{m.title}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button href="/meal-plan" variant="tint" size="lg" full>View Weekly Plan</Button>
        </>
      )}
    </section>
  );
}
