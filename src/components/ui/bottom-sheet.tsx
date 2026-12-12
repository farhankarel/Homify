"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

/** Modal bottom sheet constrained to the 430px column (Figma sheets: radius 28 top, grab handle, round close button). */
export function BottomSheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50">
      <button aria-label="Close" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] w-full max-w-[430px] flex-col rounded-t-[28px] bg-card shadow-soft outline-none">
        <span aria-hidden className="mx-auto mt-2 h-1 w-10 rounded-full bg-outline/50" />
        <div className="flex items-center justify-between px-4 pt-3 pb-3">
          <h2 id={titleId} className="text-lg font-bold tracking-[-0.45px]">{title}</h2>
          <button aria-label="Close" onClick={onClose} className="inline-flex size-9 items-center justify-center rounded-full bg-sunken"><X className="size-[18px]" aria-hidden /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Scrollable body + pinned footer slot used by the sheets. */
export function SheetBody({ children }: { children: React.ReactNode }) {
  return <div className="flex-1 overflow-y-auto px-4 pb-3">{children}</div>;
}
export function SheetFooter({ children }: { children: React.ReactNode }) {
  return <div className="px-4 pt-2 pb-5">{children}</div>;
}
