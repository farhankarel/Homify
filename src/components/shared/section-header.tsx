import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function SectionHeader({ title, aside, href, asideClassName }: { title: string; aside?: string; href?: string; asideClassName?: string }) {
  const side = aside ? (
    href ? (
      <Link href={href} className={cn("text-xs font-semibold text-ink-3 hover:underline", asideClassName)}>{aside}</Link>
    ) : (
      <span className={cn("text-[11px] font-semibold text-ink-2", asideClassName)}>{aside}</span>
    )
  ) : null;
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg leading-6 font-semibold">{title}</h2>
      {side}
    </div>
  );
}
