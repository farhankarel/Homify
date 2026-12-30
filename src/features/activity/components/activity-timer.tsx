"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Pause, Play, RotateCcw, Square, Timer } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** acc = milliseconds counted before the current run; startedAt = epoch ms of the current run (null = not running); last = the previous finished run. */
type State = { acc: number; startedAt: number | null; last: number | null; first?: number };
const KEY = (id: string) => `homify:timer:${id}`;
const EMPTY: State = { acc: 0, startedAt: null, last: null };

function read(id: string): State {
  try { const s = JSON.parse(localStorage.getItem(KEY(id)) ?? "null") as State | null; if (s && typeof s.acc === "number") return s; } catch { /* corrupt entry */ }
  return EMPTY;
}
export const clock = (ms: number) => { const s = Math.floor(ms / 1000); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return `${h > 0 ? `${h}:${String(m).padStart(2, "0")}` : String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
const words = (ms: number) => { const m = Math.round(ms / 60000); return m < 1 ? `${Math.round(ms / 1000)} detik` : m < 60 ? `${m} menit` : `${Math.floor(m / 60)} jam ${m % 60} menit`; };

/**
 * Stopwatch for one activity: start / pause / finish. The running clock survives leaving the page (start time kept in localStorage on this device);
 * pressing Finish saves the run to `activity_time_logs` (history shown on the page).
 */
export function ActivityTimer({ activityId, householdId, memberId }: { activityId: string; householdId: string; memberId: string }) {
  const router = useRouter();
  const [note, setNote] = useState<string | null>(null);
  const [s, setS] = useState<State | null>(null); // null until read on the client
  const [now, setNow] = useState(0);

  useEffect(() => { const t = setTimeout(() => { setS(read(activityId)); setNow(Date.now()); }, 0); return () => clearTimeout(t); }, [activityId]);
  const running = s?.startedAt != null;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [running]);

  function put(next: State) { setS(next); setNow(Date.now()); try { localStorage.setItem(KEY(activityId), JSON.stringify(next)); } catch { /* storage full or blocked */ } }
  const elapsed = s ? s.acc + (s.startedAt != null ? Math.max(0, now - s.startedAt) : 0) : 0;
  const started = s !== null && (s.acc > 0 || running);
  async function finish() {
    const secs = Math.round(elapsed / 1000);
    put({ acc: 0, startedAt: null, last: elapsed });
    if (secs < 1) return;
    const { error } = await createClient().from("activity_time_logs").insert({ household_id: householdId, activity_id: activityId, member_id: memberId, started_at: new Date(s?.first ?? Date.now() - elapsed).toISOString(), duration_seconds: Math.min(secs, 86400) });
    if (error) setNote("Durasi belum tersimpan ke riwayat. Coba lagi nanti."); else { setNote(null); router.refresh(); }
  }

  const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold";
  return (
    <section aria-labelledby="timer-h" className="rounded-xl bg-card p-4 shadow-card">
      <h2 id="timer-h" className="flex items-center gap-2 text-[15px] font-bold"><Timer className="size-[18px]" aria-hidden />Timer kegiatan</h2>
      <p role="timer" aria-live="off" className={cn("mt-3 text-center text-5xl font-bold tabular-nums tracking-[-1px]", running ? "text-brand" : started ? "text-ink" : "text-ink-3")}>{clock(elapsed)}</p>
      <p className="mt-1 text-center text-[11px] text-ink-2">{running ? "Sedang berlangsung…" : started ? "Dijeda" : s?.last != null ? `Terakhir: ${words(s.last)}` : "Tekan mulai saat kegiatan dimulai"}</p>
      {note && <p role="alert" className="mt-2 text-center text-[11px] font-semibold text-danger">{note}</p>}
      <div className="mt-4 flex items-center justify-center gap-2">
        {running ? (
          <button onClick={() => put({ ...s!, acc: elapsed, startedAt: null })} className={cn(btn, "bg-mint/60 text-on-mint")}><Pause className="size-4 fill-current" aria-hidden />Jeda</button>
        ) : (
          <button disabled={!s} onClick={() => put({ ...(s ?? EMPTY), startedAt: Date.now(), first: s && s.acc > 0 ? s.first : Date.now() })} className={cn(btn, "bg-brand text-white disabled:opacity-50")}><Play className="size-4 fill-current" aria-hidden />{started ? "Lanjut" : "Mulai"}</button>
        )}
        {started && <button onClick={finish} className={cn(btn, "bg-sunken text-ink")}><Square className="size-4 fill-current" aria-hidden />Selesai</button>}
        {started && !running && <button aria-label="Atur ulang" onClick={() => put({ ...EMPTY, last: s?.last ?? null })} className="inline-flex size-11 items-center justify-center rounded-full bg-sunken text-ink-2"><RotateCcw className="size-4" aria-hidden /></button>}
      </div>
    </section>
  );
}
