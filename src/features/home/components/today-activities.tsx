"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ListChecks, PenLine, Plus, Star, Trash2 } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { SwipeAction, SwipeCard } from "@/components/ui/swipe-card";
import { Avatar } from "@/components/shared/avatar";
import { Badge, XpChip } from "@/components/shared/badge";
import { SectionHeader } from "@/components/shared/section-header";
import { cn } from "@/lib/utils/cn";
import { EmptyCard } from "./empty-card";
import type { Activity } from "../types";

/** Real data: checking a task calls complete_occurrence (one star award per occurrence; can't be undone). */
export function TodayActivities({ target, items, onComplete, busyId, error, loading, canManage, onDelete }: { target: React.ReactNode; items: Activity[]; onComplete: (id: string) => void; busyId: string | null; error: string | null; loading: boolean; canManage: boolean; onDelete: (activityId: string) => Promise<boolean> }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<Activity | null>(null);
  const [busy, setBusy] = useState(false);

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
            <li key={a.id}>
             <SwipeCard disabled={!canManage} actions={<>
               <SwipeAction label={`Ubah ${a.title}`} onClick={() => router.push(`/activity-plan/${a.activityId}`)}><PenLine className="size-[18px]" aria-hidden /></SwipeAction>
               <SwipeAction label={`Hapus ${a.title}`} tone="danger" onClick={() => setDeleting(a)}><Trash2 className="size-[18px]" aria-hidden /></SwipeAction>
             </>}>
              <div className="flex items-center gap-3 px-4 py-3.5">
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
              </div>
             </SwipeCard>
            </li>
          ))}
        </ul>
      )}
      {deleting && (
        <BottomSheet title="Hapus aktivitas?" onClose={() => setDeleting(null)}>
          <SheetBody><p className="text-sm text-ink-2">“{deleting.title}” akan dihapus dari rutinitas Anda (semua hari). Riwayat penyelesaian dan bintang tetap tersimpan.</p></SheetBody>
          <SheetFooter>
            <div className="flex gap-3">
              <Button variant="tonal" size="lg" full onClick={() => setDeleting(null)}>Batal</Button>
              <Button variant="warning" size="lg" full disabled={busy} onClick={async () => { setBusy(true); const ok = await onDelete(deleting.activityId); setBusy(false); if (ok) setDeleting(null); }}>{busy ? "Menghapus…" : "Hapus"}</Button>
            </div>
          </SheetFooter>
        </BottomSheet>
      )}
    </section>
  );
}
