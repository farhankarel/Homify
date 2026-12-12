import { Construction } from "lucide-react";

/** Honest placeholder for modules not built yet — not a finished feature. */
export function ComingSoon({ title, phase }: { title: string; phase: string }) {
  return (
    <main className="mx-auto flex max-w-[430px] flex-col items-center gap-3 px-4 py-24 text-center lg:max-w-5xl">
      <Construction className="size-8 text-ink-3" aria-hidden />
      <h1 className="text-xl font-bold tracking-[-0.5px]">{title}</h1>
      <p className="text-sm text-ink-2">Not built yet — planned for {phase}.</p>
    </main>
  );
}
