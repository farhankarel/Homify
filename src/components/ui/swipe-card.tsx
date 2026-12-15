"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

const REVEAL = 104; // two 44px buttons + gaps

/**
 * Card that slides left on swipe (touch or mouse drag) to reveal `actions` (e.g. edit / delete buttons) on the right.
 * Tap the card or swipe right to close. Vertical scrolling is left to the browser (`touch-action: pan-y`).
 */
export function SwipeCard({ children, actions, className, disabled }: { children: React.ReactNode; actions: React.ReactNode; className?: string; disabled?: boolean }) {
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ px: number; x0: number; moved: boolean } | null>(null);
  const dragged = useRef(false); // the click that follows a drag must not close the card again

  if (disabled) return <div className={cn("rounded-lg bg-card shadow-card", className)}>{children}</div>;

  function down(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("[data-swipe-ignore]")) return;
    start.current = { px: e.clientX, x0: x, moved: false }; dragged.current = false;
  }
  function move(e: React.PointerEvent) {
    const s = start.current; if (!s) return;
    const dx = e.clientX - s.px;
    if (!s.moved && Math.abs(dx) < 6) return;
    if (!s.moved) { s.moved = true; dragged.current = true; setDragging(true); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
    setX(Math.max(-REVEAL, Math.min(0, s.x0 + dx)));
  }
  function up() {
    const s = start.current; start.current = null; setDragging(false);
    if (s?.moved) setX((v) => (v < -REVEAL / 2 ? -REVEAL : 0));
    else if (x !== 0) setX(0);
  }

  return (
    <div className={cn("relative", className)}>
      <div className={cn("absolute inset-y-0 right-0 flex items-stretch gap-2", x === 0 && !dragging && "invisible")} style={{ width: REVEAL - 8 }} inert={x === 0}>{actions}</div>
      <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={(e) => { if (dragged.current) { dragged.current = false; e.preventDefault(); e.stopPropagation(); return; } if (x !== 0 && !(e.target as HTMLElement).closest("[data-swipe-ignore]")) { e.preventDefault(); e.stopPropagation(); setX(0); } }}
        style={{ transform: `translateX(${x}px)`, transition: dragging ? "none" : "transform 180ms ease-out", touchAction: "pan-y" }}
        className="relative rounded-lg bg-card shadow-card">
        {children}
      </div>
    </div>
  );
}

/** Round-rect action button used inside `SwipeCard`. */
export function SwipeAction({ label, onClick, tone, children }: { label: string; onClick: () => void; tone?: "danger"; children: React.ReactNode }) {
  return (
    <button data-swipe-ignore aria-label={label} onClick={onClick}
      className={cn("flex w-11 items-center justify-center rounded-lg bg-card shadow-card", tone === "danger" ? "text-danger" : "text-slate")}>{children}</button>
  );
}
