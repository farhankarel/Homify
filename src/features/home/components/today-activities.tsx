"use client";

import Link from "next/link";
import { Check, Repeat, ListChecks } from "lucide-react";
import { Avatar } from "@/components/shared/avatar";
import { XpChip } from "@/components/shared/badge";
import { SectionHeader } from "@/components/shared/section-header";
import { cn } from "@/lib/utils/cn";
import { EmptyCard } from "./empty-card";
import type { Activity } from "../types";

/** Real data: checking a task calls complete_occurrence (one star award per occurrence; can't be undone). */
export function TodayActivities({ items, unassigned, onComplete, busyId, error, loading }: { items: Activity[]; unassigned: boolean; onComplete: (id: string) => void; busyId: string | null; error: string | null; loading: boolean }) {

  return (
    <section aria-labelledby="today-h" className="flex flex-col gap-3">
      <div id="today-h"><SectionHeader title="Aktivitas Hari Ini" aside="View all task" href="/activity-plan" /></div>
      {error && <p role="alert" className="rounded-md bg-error-container px-3 py-2 text-xs font-semibold text-on-error-container">{error}</p>}
      {loading ? <div aria-busy className="h-24 animate-pulse rounded-lg bg-sunken" /> : items.length === 0 ? (
        <EmptyCard icon={<ListChecks className="size-8" />} title="Belum ada aktivitas" body="Aktifkan rencana aktivitas per ruangan agar tugas hari ini muncul di sini." cta="Atur Aktivitas" href="/activity-plan" />
      ) : (
        <>
          {unassigned && (
            <p className="rounded-md bg-peach/50 px-3 py-2 text-xs font-semibold text-on-peach">
              Aktivitas belum ditugaskan. <Link href="/activity-plan" className="underline">Tugaskan sekarang</Link>
            </p>
          )}
          <ul className="flex flex-col gap-3">
            {items.map((a) => (
              <li key={a.id} className="flex gap-1.5 rounded-lg bg-card p-4 shadow-card">
                <div className="flex w-[47px] shrink-0 flex-col gap-2 border-r border-[#f8e8de] pr-2">
                  <span className="text-xs font-semibold">{a.time}</span>
                  <span className="flex -space-x-1">{a.assignees.length ? a.assignees.map((n) => <Avatar key={n} initials={n} />) : <span className="text-[10px] text-ink-3">—</span>}</span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2 pl-2">
                  <div className="flex items-start justify-between gap-3">
                    <p className={cn("text-base leading-6 font-semibold", a.done && "text-ink-3 line-through")}>{a.title}</p>
                    <button role="checkbox" aria-checked={a.done} aria-label={`${a.title} — ${a.done ? "completed" : "not completed"}`} disabled={a.done || busyId === a.id} onClick={() => onComplete(a.id)}
                      className={cn("relative inline-flex size-6 shrink-0 items-center justify-center rounded-xs text-white before:absolute before:-inset-2.5 before:content-['']", a.done ? "bg-brand" : "bg-tint", busyId === a.id && "opacity-50")}>
                      {a.done && <Check className="size-4" strokeWidth={3} aria-hidden />}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <XpChip>+{a.xp} Stars</XpChip>
                    {a.repeat && <span className="flex items-center gap-1 text-xs text-ink-3"><Repeat className="size-3.5" aria-hidden />{a.repeat}</span>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
