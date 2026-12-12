import { House } from "lucide-react";

export function LogoPill() {
  return (
    <div className="mx-auto inline-flex h-14 items-center gap-3 rounded-full bg-white px-4 shadow-card">
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-lavender text-magenta"><House className="size-5 fill-current" aria-hidden /></span>
      <span className="text-xl font-extrabold tracking-[-0.5px]">Homify</span>
    </div>
  );
}
