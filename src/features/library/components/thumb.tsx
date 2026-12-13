import { Camera, Globe, Play } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { categoryOf } from "../options";

const tint = { mint: "from-mint/60 to-mint/20 text-on-mint", periwinkle: "from-periwinkle to-tint text-ink-2", teal: "from-teal/60 to-teal/20 text-on-teal", peach: "from-peach to-peach/40 text-peach-strong", lavender: "from-lavender to-tint text-on-lavender", danger: "", brand: "" } as const;

/** Placeholder for a saved item's picture (link previews/thumbnails need a backend service we don't have yet). */
export function Thumb({ platform, category, className }: { platform: string | null; category: string | null; className?: string }) {
  const Icon = platform === "Instagram" ? Camera : platform === "Website" || !platform ? Globe : Play;
  const tone = categoryOf(category)?.tone ?? "periwinkle";
  return <span aria-hidden className={cn("inline-flex items-center justify-center bg-gradient-to-br", tint[tone], className)}><Icon className="size-1/3" /></span>;
}
