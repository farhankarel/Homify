"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellOff, Pause, Play, RotateCcw, Square, Timer, Volume2, VolumeX } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

/**
 * target = countdown length in ms (0 = stopwatch, counts up); acc = ms counted before the current run; startedAt = epoch ms of the current run
 * (null = not running); last = length of the previous finished run; first = when the first run began (for the history row).
 */
type State = { target: number; acc: number; startedAt: number | null; last: number | null; first?: number };
const KEY = (id: string) => `homify:timer:${id}`;
const SOUND_KEY = "homify:timer:sound";
const DEFAULT: State = { target: 5 * 60000, acc: 0, startedAt: null, last: null };
const MAX = 6 * 3600000;
const PRESETS = [5, 10, 15, 30, 60];

function read(id: string): State {
  try { const s = JSON.parse(localStorage.getItem(KEY(id)) ?? "null") as State | null; if (s && typeof s.acc === "number") return { ...DEFAULT, ...s }; } catch { /* corrupt entry */ }
  return DEFAULT;
}
export const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : `${m}:${String(s % 60).padStart(2, "0")}`; };
const up = (ms: number) => clock(Math.floor(ms / 1000) * 1000); // stopwatch: floor so it starts at 0:00
const words = (ms: number) => { const m = Math.round(ms / 60000); return m < 1 ? `${Math.round(ms / 1000)} detik` : m < 60 ? `${m} menit` : `${Math.floor(m / 60)} jam ${m % 60} menit`; };

/**
 * Timer for one activity: pick minutes (or stopwatch), start / pause / finish. A ticking sound plays each second (can be muted) and when time is up
 * the alarm rings and a notification is shown. Sound and notification work while this page is open (also in a background tab); they cannot fire if the phone is
 * locked or the app is closed. The running clock survives leaving the page (kept in localStorage on this device); a finished run is saved to `activity_time_logs`.
 */
export function ActivityTimer({ activityId, householdId, memberId, title }: { activityId: string; householdId: string; memberId: string; title: string }) {
  const router = useRouter();
  const [s, setS] = useState<State | null>(null); // null until read on the client
  const [now, setNow] = useState(0);
  const [sound, setSound] = useState(true);
  const [ringing, setRinging] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const alarm = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastSec = useRef(-1);
  const autoFinish = useRef<() => void>(() => {});

  useEffect(() => {
    const t = setTimeout(() => { setS(read(activityId)); setNow(Date.now()); setSound(localStorage.getItem(SOUND_KEY) !== "off"); }, 0);
    return () => clearTimeout(t);
  }, [activityId]);

  const running = s?.startedAt != null;
  const elapsed = s ? s.acc + (s.startedAt != null ? Math.max(0, now - s.startedAt) : 0) : 0;
  const counting = !!s && s.target > 0;
  const remaining = s ? s.target - elapsed : 0;
  const started = !!s && (s.acc > 0 || running);

  // --- sound ---
  const beep = useCallback((freq: number, ms: number, vol: number) => {
    const ctx = audio.current; if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq; o.type = "sine";
    g.gain.setValueAtTime(vol, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + ms / 1000);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000);
  }, []);
  function unlock() { // must run inside a click so the browser allows sound later
    try {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!audio.current && C) audio.current = new C();
      void audio.current?.resume();
    } catch { /* no audio */ }
  }
  const stopAlarm = useCallback(() => { if (alarm.current) clearInterval(alarm.current); alarm.current = null; setRinging(false); }, []);
  const startAlarm = useCallback(() => {
    setRinging(true);
    let n = 0;
    const ring = () => { beep(880, 180, 0.4); setTimeout(() => beep(880, 180, 0.4), 260); if (++n >= 25) stopAlarm(); };
    ring(); alarm.current = setInterval(ring, 1000);
    try { navigator.vibrate?.([300, 150, 300, 150, 300]); } catch { /* unsupported */ }
  }, [beep, stopAlarm]);
  useEffect(() => stopAlarm, [stopAlarm]);

  async function notify() {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const opts = { body: `Waktu “${title}” sudah habis.`, tag: `timer-${activityId}`, icon: "/icon-192.png", data: { url: `/activity-plan/${activityId}` } };
    try {
      const reg = await navigator.serviceWorker?.getRegistration("/");
      if (reg) await reg.showNotification("⏰ Timer selesai", opts); else new Notification("⏰ Timer selesai", opts);
    } catch { /* blocked */ }
  }

  // --- state ---
  function put(next: State) { setS(next); setNow(Date.now()); try { localStorage.setItem(KEY(activityId), JSON.stringify(next)); } catch { /* storage full or blocked */ } }
  async function save(ms: number, first: number | undefined) {
    const secs = Math.round(ms / 1000);
    if (secs < 1) return;
    const { error } = await createClient().from("activity_time_logs").insert({ household_id: householdId, activity_id: activityId, member_id: memberId, started_at: new Date(first ?? Date.now() - ms).toISOString(), duration_seconds: Math.min(secs, 86400) });
    if (error) setNote("Durasi belum tersimpan ke riwayat. Coba lagi nanti."); else { setNote(null); router.refresh(); }
  }
  function finish(auto: boolean) {
    if (!s) return;
    const ms = auto ? s.target : elapsed;
    put({ ...s, acc: 0, startedAt: null, last: ms, first: undefined });
    void save(ms, s.first);
    if (auto) { if (sound) startAlarm(); void notify(); }
  }
  useEffect(() => { autoFinish.current = () => finish(true); });

  // tick: refresh the clock, play the tick sound each new second, end the countdown
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      const n = Date.now(); setNow(n);
      setS((cur) => {
        if (!cur || cur.startedAt == null) return cur;
        const el = cur.acc + (n - cur.startedAt);
        const sec = Math.floor(el / 1000);
        if (sec !== lastSec.current) { lastSec.current = sec; if (sound) beep(1200, 25, 0.04); }
        return cur;
      });
      const cur = JSON.parse(localStorage.getItem(KEY(activityId)) ?? "null") as State | null;
      if (cur && cur.target > 0 && cur.startedAt != null && cur.acc + (n - cur.startedAt) >= cur.target) autoFinish.current();
    }, 250);
    return () => clearInterval(t);
  }, [running, sound, beep, activityId]);

  async function start() {
    unlock();
    stopAlarm();
    if (typeof Notification !== "undefined" && Notification.permission === "default" && counting) { try { await Notification.requestPermission(); } catch { /* ignore */ } }
    const cur = s ?? DEFAULT; const t = Date.now();
    lastSec.current = Math.floor(cur.acc / 1000);
    put({ ...cur, startedAt: t, first: cur.acc > 0 ? cur.first : t });
  }
  const setTarget = (ms: number) => put({ ...(s ?? DEFAULT), target: Math.max(0, Math.min(MAX, ms)) });
  const toggleSound = () => { const v = !sound; setSound(v); try { localStorage.setItem(SOUND_KEY, v ? "on" : "off"); } catch { /* ignore */ } if (v) unlock(); else stopAlarm(); };

  const chip = "inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-semibold";
  const bell = typeof Notification !== "undefined" && Notification.permission === "granted";
  return (
    <section aria-labelledby="timer-h" className="rounded-xl bg-card p-4 shadow-card">
      <div className="flex items-center justify-between">
        <h2 id="timer-h" className="flex items-center gap-2 text-[15px] font-bold"><Timer className="size-[18px]" aria-hidden />Timer kegiatan</h2>
        <button onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Matikan suara" : "Nyalakan suara"} className="inline-flex size-9 items-center justify-center rounded-full bg-sunken text-ink-2">{sound ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}</button>
      </div>

      <p role="timer" aria-live="off" className={cn("mt-4 text-center text-6xl font-normal tabular-nums tracking-[-1px]", ringing ? "text-danger" : running ? "text-brand" : "text-ink")}>
        {s === null ? "0:00" : counting ? clock(Math.max(0, remaining)) : up(elapsed)}
      </p>
      <div aria-hidden className="mx-auto mt-2 h-px w-48 bg-brand/40" />
      <p className="mt-2 text-center text-[11px] text-ink-2">
        {ringing ? "Waktu habis!" : running ? (counting ? `Berjalan · total ${words(s!.target)}` : "Stopwatch berjalan…") : started ? "Dijeda" : s?.last != null ? `Terakhir: ${words(s.last)}` : counting ? "Atur waktu lalu tekan mulai" : "Stopwatch: hitung berapa lama kegiatan"}
      </p>

      {counting && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {[["+0:30", 30000], ["+1:00", 60000], ["+5:00", 300000]].map(([l, ms]) => <button key={l} onClick={() => setTarget(s!.target + (ms as number))} className={cn(chip, "bg-periwinkle text-ink")}>{l}</button>)}
        </div>
      )}
      {!started && (
        <div role="group" aria-label="Pilih durasi" className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {PRESETS.map((m) => <button key={m} aria-pressed={counting && s!.target === m * 60000} onClick={() => setTarget(m * 60000)} className={cn(chip, "h-9 text-xs", counting && s!.target === m * 60000 ? "bg-brand text-white" : "bg-sunken text-ink-2")}>{m} mnt</button>)}
          <button aria-pressed={s !== null && !counting} onClick={() => setTarget(0)} className={cn(chip, "h-9 text-xs", s !== null && !counting ? "bg-brand text-white" : "bg-sunken text-ink-2")}>Stopwatch</button>
        </div>
      )}

      {note && <p role="alert" className="mt-2 text-center text-[11px] font-semibold text-danger">{note}</p>}
      <div className="mt-4 flex items-center justify-center gap-2">
        {ringing ? (
          <button onClick={stopAlarm} className={cn(chip, "h-11 bg-danger text-white")}><BellOff className="size-4" aria-hidden />Matikan alarm</button>
        ) : running ? (
          <button onClick={() => put({ ...s!, acc: elapsed, startedAt: null })} className={cn(chip, "h-11 bg-mint/60 text-on-mint")}><Pause className="size-4 fill-current" aria-hidden />Jeda</button>
        ) : (
          <button disabled={!s || (counting && s.target - elapsed <= 0)} onClick={start} className={cn(chip, "h-11 bg-brand text-white disabled:opacity-50")}><Play className="size-4 fill-current" aria-hidden />{started ? "Lanjut" : "Mulai"}</button>
        )}
        {started && !ringing && <button onClick={() => finish(false)} className={cn(chip, "h-11 bg-sunken text-ink")}><Square className="size-4 fill-current" aria-hidden />Selesai</button>}
        {started && !running && !ringing && <button aria-label="Atur ulang" onClick={() => put({ ...s!, acc: 0, startedAt: null, first: undefined })} className="inline-flex size-11 items-center justify-center rounded-full bg-sunken text-ink-2"><RotateCcw className="size-4" aria-hidden /></button>}
      </div>
      {counting && !bell && typeof Notification !== "undefined" && Notification.permission !== "denied" && <p className="mt-3 flex items-center justify-center gap-1 text-[11px] text-ink-3"><Bell className="size-3" aria-hidden />Izinkan notifikasi saat menekan Mulai agar ada pemberitahuan ketika waktu habis.</p>}
    </section>
  );
}
