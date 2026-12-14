import { House } from "lucide-react";

export function LogoPill() {
  return (
    <div className="mx-auto inline-flex h-14 items-center gap-3 px-4">
      <span className="inline-flex size-9 items-center justify-center rounded-full bg-lavender text-magenta"><House className="size-5 fill-current" aria-hidden /></span>
      <span className="text-xl font-extrabold tracking-[-0.5px]">Homify</span>
    </div>
  );
}
