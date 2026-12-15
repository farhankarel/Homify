"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, PenLine, Plus, Star, Trash2 } from "lucide-react";
import { Avatar } from "@/components/shared/avatar";
import type { Tone } from "@/components/shared/badge";
import { SwipeAction, SwipeCard } from "@/components/ui/swipe-card";
import { cn } from "@/lib/utils/cn";

export type TaskCardData = { id: string; activityId: string; title: string; time: string | null; repeat?: string; repeatTone?: Tone; xp: number; done: boolean; assignees: string[]; room?: string };

const pill = "inline-flex items-center gap-0.5 rounded-full px-2.5 py-[3px] text-[11px] leading-3 font-medium";

/**
 * One routine on a day (same card on Home and Activity): title, time / repeat / stars pills, assignee initials and the checklist box.
 * Swipe left (owner/adults) reveals edit and delete. Tapping Assign or the initials opens the assign popup.
 */
export function TaskCard({ task: a, canManage, busy, onToggle, onAssign, onDelete }: { task: TaskCardData; canManage: boolean; busy: boolean; onToggle: () => void; onAssign: () => void; onDelete: () => void }) {
  const router = useRouter();
  return (
    <SwipeCard disabled={!canManage} actions={<>
      <SwipeAction label={`Ubah ${a.title}`} onClick={() => router.push(`/activity-plan/${a.activityId}`)}><PenLine className="size-[18px]" aria-hidden /></SwipeAction>
      <SwipeAction label={`Hapus ${a.title}`} tone="danger" onClick={onDelete}><Trash2 className="size-[18px]" aria-hidden /></SwipeAction>
    </>}>
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="min-w-0 flex-1">
          {canManage
            ? <Link href={`/activity-plan/${a.activityId}`} className={cn("block text-base leading-6 font-semibold", a.done && "text-ink-3 line-through")}>{a.title}</Link>
            : <p className={cn("text-base leading-6 font-semibold", a.done && "text-ink-3 line-through")}>{a.title}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {a.time && <span className={cn(pill, "bg-canvas text-ink")}>{a.time}</span>}
            {a.repeat && <span className={cn(pill, "bg-canvas text-pill-green")}>{a.repeat}</span>}
            <span className={cn(pill, "bg-pill-peach text-pill-orange")}>+{a.xp}<Star className="size-2.5 fill-current" aria-label="bintang" /></span>
            {a.room && <span className={cn(pill, "bg-canvas text-ink-2")}>{a.room}</span>}
          </div>
        </div>
        {a.assignees.length === 0 ? (
          canManage ? <button onClick={onAssign} aria-label={`Tugaskan ${a.title}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-tint px-3.5 text-xs font-semibold"><Plus className="size-4" aria-hidden />Assign</button> : null
        ) : (
          <>
            {canManage ? (
              <button onClick={onAssign} aria-label={`Ditugaskan ke ${a.assignees.join(", ")}. Ubah`} className="flex shrink-0 -space-x-2">{a.assignees.map((n) => <Avatar key={n} initials={n} tinted />)}</button>
            ) : <span className="flex shrink-0 -space-x-2">{a.assignees.map((n) => <Avatar key={n} initials={n} tinted />)}</span>}
            <button role="checkbox" aria-checked={a.done} aria-label={`${a.title} — ${a.done ? "selesai, ketuk untuk batalkan" : "belum selesai"}`} disabled={busy} onClick={onToggle}
              className={cn("relative inline-flex size-6 shrink-0 items-center justify-center rounded-xs text-white before:absolute before:-inset-2.5 before:content-['']", a.done ? "bg-brand-accent" : "bg-tint", busy && "opacity-50")}>
              {a.done && <Check className="size-4" strokeWidth={3} aria-hidden />}
            </button>
          </>
        )}
      </div>
    </SwipeCard>
  );
}
