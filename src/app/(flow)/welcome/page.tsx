import { ArrowRight, Archive, CircleCheck, UsersRound, UtensilsCrossed } from "lucide-react";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { LogoPill } from "@/components/shared/logo-pill";
import { Button } from "@/components/ui/button";

const highlights = [
  { icon: CircleCheck, label: "Tasks", color: "text-brand" },
  { icon: UtensilsCrossed, label: "Meals", color: "text-peach-strong" },
  { icon: Archive, label: "Essentials", color: "text-on-teal" },
];

export default function WelcomePage() {
  return (
    <Screen>
      <div className="flex flex-col gap-10 px-4 pt-[72px]">
        <LogoPill />
        <section className="rounded-lg bg-card p-4 shadow-soft">
          {/* Hero illustration: Figma raster not available here — placeholder gradient. */}
          <div className="relative h-56 overflow-hidden rounded-lg bg-gradient-to-br from-mint/60 via-periwinkle to-peach/70">
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold"><UsersRound className="size-4 text-brand" aria-hidden />Family Hub</span>
          </div>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {highlights.map(({ icon: Icon, label, color }) => (
              <li key={label} className="flex flex-col items-center gap-1.5 rounded-lg bg-tint py-3 text-xs font-semibold"><Icon className={`size-5 ${color}`} aria-hidden />{label}</li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-xl font-extrabold tracking-[-0.5px]">Welcome to Homify!</h1>
          <p className="text-base leading-6 font-bold text-brand">Let&apos;s make your home a happier, more organized place.</p>
          <p className="text-sm leading-5 text-ink-2">Manage your family routines, household tasks, meals, and home essentials in one place.</p>
        </section>
      </div>
      <ScreenFooter>
        <Button href="/login" size="lg" full>Let&apos;s Get Started <ArrowRight className="size-5" aria-hidden /></Button>
      </ScreenFooter>
    </Screen>
  );
}
