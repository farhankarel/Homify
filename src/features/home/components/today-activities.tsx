"use client";

import { useState } from "react";
import { ListChecks } from "lucide-react";
import { SectionHeader } from "@/components/shared/section-header";
import { DeleteActivitySheet } from "@/features/activity/components/delete-sheet";
import { TaskCard } from "@/features/activity/components/task-card";
import { EmptyCard } from "./empty-card";
import type { Activity } from "../types";

/** Real data: checking a task calls complete_occurrence (one star award per occurrence; can't be undone). */
export function TodayActivities({ target, tabs, emptyFiltered, items, onComplete, busyId, error, loading, canManage, onAssign, onDelete }: {
  target: React.ReactNode; tabs?: React.ReactNode; emptyFiltered?: string | null; items: Activity[]; onComplete: (id: string) => void; busyId: string | null; error: string | null; loading: boolean;
  canManage: boolean; onAssign: (activityId: string) => void; onDelete: (activityId: string) => Promise<boolean>;
}) {
  const [deleting, setDeleting] = useState<Activity | null>(null);
  return (
    <section aria-labelledby="today-h" className="flex flex-col gap-3">
      <div id="today-h"><SectionHeader title="Today Activity" aside="View all task" href="/activity-plan" /></div>
      {target}
      {tabs}
      {error && <p role="alert" className="rounded-md bg-error-container px-3 py-2 text-xs font-semibold text-on-error-container">{error}</p>}
      {loading ? <div aria-busy className="h-24 animate-pulse rounded-lg bg-sunken" /> : items.length === 0 && emptyFiltered ? <p className="rounded-lg bg-card p-5 text-center text-sm text-ink-2 shadow-card">{emptyFiltered}</p> : items.length === 0 ? (
        <EmptyCard icon={<ListChecks className="size-8" />} title="Belum ada aktivitas" body="Aktifkan rencana aktivitas per ruangan agar tugas hari ini muncul di sini." cta="Atur Aktivitas" href="/activity-plan" />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((a) => (
            <li key={a.id}><TaskCard task={a} canManage={canManage} busy={busyId === a.id} onToggle={() => onComplete(a.id)} onAssign={() => onAssign(a.activityId)} onDelete={() => setDeleting(a)} /></li>
          ))}
        </ul>
      )}
      {deleting && <DeleteActivitySheet title={deleting.title} onClose={() => setDeleting(null)} onConfirm={() => onDelete(deleting.activityId)} />}
    </section>
  );
}
