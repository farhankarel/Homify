import { cn } from "@/lib/utils/cn";

/** Full-height column; put <ScreenFooter> last so the CTA sits at the bottom (Figma "sticky footer CTA"). */
export function Screen({ children, tone = "canvas", className }: { children?: React.ReactNode; tone?: "canvas" | "alt"; className?: string }) {
  return <div className={cn("flex min-h-dvh flex-col", tone === "alt" ? "bg-canvas-alt" : "bg-canvas", className)}>{children}</div>;
}

export function ScreenFooter({ children }: { children: React.ReactNode }) {
  return <div className="mt-auto flex flex-col items-center gap-3 px-4 pt-6 pb-6">{children}</div>;
}
