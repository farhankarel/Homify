"use client";

import Link from "next/link";
import { Check, ListChecks, Plus, Star } from "lucide-react";
import { Avatar } from "@/components/shared/avatar";
import { Badge, XpChip } from "@/components/shared/badge";
import { SectionHeader } from "@/components/shared/section-header";
import { cn } from "@/lib/utils/cn";
import { EmptyCard } from "./empty-card";
import type { Activity } from "../types";

/** Real data: checking a task calls complete_occurrence (one star award per occurrence; can't be undone). */
export function TodayActivities({ target, items, onComplete, busyId, error, loading }: { target: React.ReactNode; items: Activity[]; onComplete: (id: string) => void; busyId: string | null; error: string | null; loading: boolean }) {

  return (
    <section aria-labelledby="today-h" className="flex flex-col gap-3">
      <div id="today-h"><SectionHeader title="Today Activity" aside="View all task" href="/activity-plan" /></div>
      {target}
      {error && <p role="alert" className="rounded-md bg-error-container px-3 py-2 text-xs font-semibold text-on-error-container">{error}</p>}
      {loading ? <div aria-busy className="h-24 animate-pulse rounded-lg bg-sunken" /> : items.length === 0 ? (
        <EmptyCard icon={<ListChecks className="size-8" />} title="Belum ada aktivitas" body="Aktifkan rencana aktivitas per ruangan agar tugas hari ini muncul di sini." cta="Atur Aktivitas" href="/activity-plan" />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-lg bg-card px-4 py-3.5 shadow-card">
              <div className="min-w-0 flex-1">
                <p className={cn("text-base leading-6 font-semibold", a.done && "text-ink-3 line-through")}>{a.title}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[11px] font-medium text-ink-2">{a.time}</span>
                  {a.repeat && <Badge tone="mint">{a.repeat}</Badge>}
                  <XpChip>+{a.xp} <Star className="ml-0.5 size-2.5 fill-current" aria-label="stars" /></XpChip>
                </div>
              </div>
              {a.assignees.length === 0 ? (
                <Link href="/activity-plan" aria-label={`Tugaskan ${a.title}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-tint px-3.5 text-xs font-semibold"><Plus className="size-4" aria-hidden />Assign</Link>
              ) : (
                <>
                  <span className="flex shrink-0 -space-x-1">{a.assignees.map((n) => <Avatar key={n} initials={n} />)}</span>
                  <button role="checkbox" aria-checked={a.done} aria-label={`${a.title} — ${a.done ? "completed" : "not completed"}`} disabled={a.done || busyId === a.id} onClick={() => onComplete(a.id)}
                    className={cn("relative inline-flex size-6 shrink-0 items-center justify-center rounded-xs text-white before:absolute before:-inset-2.5 before:content-['']", a.done ? "bg-brand-accent" : "bg-tint", busyId === a.id && "opacity-50")}>
                    {a.done && <Check className="size-4" strokeWidth={3} aria-hidden />}
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
