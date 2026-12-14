"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { NAV_ITEMS } from "./nav-items";

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t border-outline/30 bg-canvas-alt/90 shadow-nav backdrop-blur-xl">
      <ul className="mx-auto flex h-16 max-w-[430px] items-stretch justify-around">
        {NAV_ITEMS.filter((i) => i.mobile).map(({ href, label, icon: Icon }) => {
          const active = path === href || path.startsWith(href + "/") || (href === "/inventory" && path === "/grocery"); // Grocery lives under Inventory
          return (
            <li key={href} className="flex-1">
              <Link href={href} aria-current={active ? "page" : undefined}
                className={cn("flex h-full min-h-12 flex-col items-center justify-center gap-0.5 text-[11px] font-bold tracking-[0.44px]", active ? "text-brand" : "text-ink-3")}>
                <Icon className="size-[22px]" strokeWidth={active ? 2.5 : 2} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
