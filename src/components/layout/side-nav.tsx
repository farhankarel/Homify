"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { NAV_ITEMS } from "./nav-items";

export function SideNav() {
  const path = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r border-outline/30 bg-canvas-alt p-5 lg:flex">
      <Link href="/home" className="flex items-center gap-2">
        <span className="inline-flex size-9 items-center justify-center rounded-md bg-lavender text-on-lavender"><Home className="size-5" aria-hidden /></span>
        <span className="text-[17px] font-extrabold tracking-[-0.425px]">Homify</span>
      </Link>
      <nav aria-label="Main">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = path === href || path.startsWith(href + "/");
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined}
                  className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold", active ? "bg-brand-accent/15 text-brand" : "text-ink-2 hover:bg-sunken")}>
                  <Icon className="size-5" aria-hidden />{label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
