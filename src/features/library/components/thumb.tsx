"use client";

import { useState } from "react";
import { Camera, Globe, Play } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { categoryOf } from "../options";

const tint = { mint: "from-mint/70 to-mint/20 text-on-mint", periwinkle: "from-periwinkle to-tint text-ink-2", teal: "from-teal/70 to-teal/20 text-on-teal", peach: "from-peach to-peach/40 text-peach-strong", lavender: "from-lavender to-tint text-on-lavender", danger: "", brand: "" } as const;

/**
 * Picture of a saved item: the cover/thumbnail when we have one, otherwise a dummy cover (soft gradient, the category's
 * icon large, the source's icon as a badge). Falls back to the dummy if the image fails to load.
 */
export function Thumb({ platform, category, src, className }: { platform: string | null; category: string | null; src?: string | null; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const cat = categoryOf(category);
  const Cat = cat?.icon ?? Globe;
  const Src = platform === "Instagram" ? Camera : platform === "Website" || !platform ? Globe : Play;
  const tone = cat?.tone ?? "periwinkle";
  if (src && failed !== src) {
    // eslint-disable-next-line @next/next/no-img-element -- our own storage copy or an arbitrary remote thumbnail; no image optimiser/allow-list
    return <img src={src} alt="" draggable={false} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(src)} className={cn("bg-sunken object-cover", className)} />;
  }
  return (
    <span aria-hidden className={cn("relative inline-flex items-center justify-center overflow-hidden bg-gradient-to-br", tint[tone], className)}>
      <Cat className="size-1/2 opacity-80" strokeWidth={1.5} />
      <span className="absolute right-[8%] bottom-[8%] inline-flex size-[26%] items-center justify-center rounded-full bg-card/80"><Src className="size-1/2" /></span>
    </span>
  );
}
