"use client";

import { useState } from "react";
import { Camera, Globe, Play } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { categoryOf } from "../options";

const tint = { mint: "from-mint/60 to-mint/20 text-on-mint", periwinkle: "from-periwinkle to-tint text-ink-2", teal: "from-teal/60 to-teal/20 text-on-teal", peach: "from-peach to-peach/40 text-peach-strong", lavender: "from-lavender to-tint text-on-lavender", danger: "", brand: "" } as const;

/** Picture of a saved item: the link's thumbnail when we have one (falls back to the icon placeholder if it fails to load). */
export function Thumb({ platform, category, src, className }: { platform: string | null; category: string | null; src?: string | null; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const Icon = platform === "Instagram" ? Camera : platform === "Website" || !platform ? Globe : Play;
  const tone = categoryOf(category)?.tone ?? "periwinkle";
  if (src && failed !== src) {
    // eslint-disable-next-line @next/next/no-img-element -- arbitrary remote thumbnails; no image optimiser/allow-list for user links
    return <img src={src} alt="" draggable={false} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(src)} className={cn("bg-sunken object-cover", className)} />;
  }
  return <span aria-hidden className={cn("inline-flex items-center justify-center bg-gradient-to-br", tint[tone], className)}><Icon className="size-1/3" /></span>;
}
