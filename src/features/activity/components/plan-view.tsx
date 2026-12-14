"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, PenLine, Plus, Sparkles, Trash2 } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { SwipeAction, SwipeCard } from "@/components/ui/swipe-card";
import { Badge } from "@/components/shared/badge";
import { Avatar } from "@/components/shared/avatar";
import { createClient } from "@/lib/supabase/client";
import { roomIcon } from "@/lib/room-icons";
import { cn } from "@/lib/utils/cn";
import { frequencyBadge } from "../recurrence";
import { seedRoutines } from "../seed";
import { initialOf, type ActivityRow, type Member, type Room } from "../types";

type Props = { householdId: string; rooms: Room[]; members: Member[]; activities: ActivityRow[]; canManage: boolean; initialRoomId?: string };

function Time({ iso }: { iso: string }) {
  const d = new Date(iso);
  return <time dateTime={iso} suppressHydrationWarning className="text-xs font-medium text-ink-2">{String(d.getHours()).padStart(2, "0")}:{String(d.getMinutes()).padStart(2, "0")}</time>;
}

export function PlanView({ householdId, rooms, members, activities, canManage, initialRoomId }: Props) {
  const router = useRouter();
  const [items, setItems] = useState(activities);
  const [roomId, setRoomId] = useState(rooms.find((r) => r.id === initialRoomId)?.id ?? rooms[0]?.id);
  const [assigning, setAssigning] = useState<ActivityRow | null>(null);
  const [deleting, setDeleting] = useState<ActivityRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shown = items.filter((a) => a.roomId === roomId);
  const roomsWithActivities = new Set(items.map((a) => a.roomId).filter(Boolean)).size;
  const memberName = (id: string | null) => members.find((m) => m.id === id)?.name;

  async function assign(a: ActivityRow, memberId: string | null) {
    setBusy(true); setError(null);
    const { error } = await createClient().from("activities").update({ assigned_member_id: memberId }).eq("id", a.id);
    setBusy(false);
    if (error) { setError("Gagal menugaskan. Coba lagi."); return; }
    setItems((p) => p.map((x) => (x.id === a.id ? { ...x, assignedId: memberId } : x)));
    setAssigning(null);
  }
  async function remove(a: ActivityRow) {
    setBusy(true); setError(null);
    const { error } = await createClient().from("activities").update({ is_active: false }).eq("id", a.id); // soft delete keeps completion/star history
    setBusy(false);
    if (error) { setError("Gagal menghapus. Coba lagi."); return; }
    setItems((p) => p.filter((x) => x.id !== a.id));
    setDeleting(null);
  }
  async function loadSuggested() {
    setBusy(true); setError(null);
    try {
      await seedRoutines(createClient(), householdId, rooms);
      router.refresh();
    } catch { setError("Gagal memuat saran. Coba lagi."); }
    setBusy(false);
  }

  return (
    <main className="px-4 pt-4 pb-6">
      <h1 className="text-xl leading-7 font-bold tracking-[-0.5px]">{items.length ? "Rutinitas rumah Anda sudah siap!" : "Atur rutinitas rumah Anda"}</h1>
      <p className="mt-1 text-sm leading-5 text-ink-2">
        {items.length ? "Kami telah menyiapkan aktivitas penting untuk setiap ruangan. Sesuaikan dengan kebutuhan rumah tangga Anda." : "Belum ada aktivitas. Mulai dari saran kami atau tambahkan sendiri."}
      </p>
      {items.length > 0 && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-[11px] font-bold shadow-card">
          <span aria-hidden className="size-2 rounded-full bg-brand" />{items.length} aktivitas aktif di {roomsWithActivities} ruangan
        </p>
      )}

      {rooms.length > 0 && (
        <div role="tablist" aria-label="Ruangan" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {rooms.map((r) => {
            const Icon = roomIcon(r.category ?? r.name); const on = r.id === roomId;
            return (
              <button key={r.id} role="tab" aria-selected={on} onClick={() => setRoomId(r.id)}
                className={cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-bold transition", on ? "bg-brand text-white shadow-float" : "bg-card text-ink-2 shadow-card")}>
                <Icon className="size-4" aria-hidden />{r.name}
              </button>
            );
          })}
        </div>
      )}

      {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}

      {items.length === 0 && canManage && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg bg-card p-6 text-center shadow-card">
          <Sparkles className="size-6 text-brand" aria-hidden />
          <p className="text-sm text-ink-2">Kami bisa membuat rutinitas awal berdasarkan ruangan Anda.</p>
          <Button disabled={busy || rooms.length === 0} onClick={loadSuggested}>{busy ? "Memuat…" : "Muat saran rutinitas"}</Button>
        </div>
      )}

      <ul className="mt-4 flex flex-col gap-3">
        {shown.map((a) => {
          const f = frequencyBadge(a.rule); const who = memberName(a.assignedId);
          return (
            <li key={a.id}>
              <SwipeCard disabled={!canManage} actions={<>
                <SwipeAction label={`Ubah ${a.title}`} onClick={() => router.push(`/activity-plan/${a.id}`)}><PenLine className="size-[18px]" aria-hidden /></SwipeAction>
                <SwipeAction label={`Hapus ${a.title}`} tone="danger" onClick={() => setDeleting(a)}><Trash2 className="size-[18px]" aria-hidden /></SwipeAction>
              </>}>
                <div className="flex items-center gap-2 p-3.5">
                  <div className="min-w-0 flex-1">
                    {canManage ? <Link href={`/activity-plan/${a.id}`} className="text-[15px] leading-5 font-semibold">{a.title}</Link> : <p className="text-[15px] leading-5 font-semibold">{a.title}</p>}
                    <div className="mt-1.5 flex items-center gap-2"><Badge tone={f.tone}>{f.text}</Badge>{a.hasTime && <Time iso={a.startAt} />}</div>
                  </div>
                  {canManage ? (
                    <button onClick={() => setAssigning(a)} aria-label={who ? `Ditugaskan ke ${who}. Ubah` : `Tugaskan ${a.title}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-tint px-3 text-xs font-semibold">
                      {who ? <><Avatar initials={initialOf(who)} />{who}</> : <><Plus className="size-4" aria-hidden />Tugaskan</>}
                    </button>
                  ) : who ? <span className="inline-flex items-center gap-1.5 text-xs font-semibold"><Avatar initials={initialOf(who)} />{who}</span> : null}
                </div>
              </SwipeCard>
            </li>
          );
        })}
        {rooms.length > 0 && shown.length === 0 && items.length > 0 && <li className="rounded-lg bg-card p-5 text-center text-sm text-ink-2 shadow-card">Belum ada aktivitas di ruangan ini.</li>}
      </ul>

      {canManage && rooms.length > 0 && (
        <Link href={`/activity-plan/new?room=${roomId ?? ""}`} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sunken text-sm font-bold text-ink"><Plus className="size-5 text-brand" aria-hidden />Tambah Aktivitas</Link>
      )}

      {assigning && (
        <BottomSheet title="Tugaskan ke" onClose={() => setAssigning(null)}>
          <SheetBody>
            <ul className="flex flex-col gap-2">
              {[{ id: null, name: "Belum ditugaskan" } as { id: string | null; name: string }, ...members].map((m) => {
                const on = assigning.assignedId === m.id;
                return (
                  <li key={m.id ?? "none"}>
                    <button disabled={busy} onClick={() => assign(assigning, m.id)} className={cn("flex w-full items-center gap-3 rounded-lg border p-3 text-left", on ? "border-brand bg-mint/30" : "border-outline/40 bg-canvas-alt")}>
                      <Avatar size="md" initials={m.id ? initialOf(m.name) : "–"} />
                      <span className="flex-1 text-sm font-semibold">{m.name}</span>
                      {on && <Check className="size-5 text-brand" aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </SheetBody>
        </BottomSheet>
      )}
      {deleting && (
        <BottomSheet title="Hapus aktivitas?" onClose={() => setDeleting(null)}>
          <SheetBody><p className="text-sm text-ink-2">“{deleting.title}” akan dihapus dari rutinitas Anda. Riwayat penyelesaian dan bintang tetap tersimpan.</p></SheetBody>
          <SheetFooter>
            <div className="flex gap-3">
              <Button variant="tonal" size="lg" full onClick={() => setDeleting(null)}>Batal</Button>
              <Button variant="warning" size="lg" full disabled={busy} onClick={() => remove(deleting)}>{busy ? "Menghapus…" : "Hapus"}</Button>
            </div>
          </SheetFooter>
        </BottomSheet>
      )}
    </main>
  );
}
