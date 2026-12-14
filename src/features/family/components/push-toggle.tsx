"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const b64 = (buf: ArrayBuffer | null) => (buf ? btoa(String.fromCharCode(...new Uint8Array(buf))) : "");
function keyBytes(s: string) {
  const raw = atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "="));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}
const supported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && !!VAPID;

/** Removes this device's push subscription (used on log out so the next person on the device isn't notified for this account). */
export async function removePushOnThisDevice() {
  try {
    if (!supported()) return;
    const sub = await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription();
    if (!sub) return;
    await createClient().rpc("remove_push_subscription", { p_endpoint: sub.endpoint });
    await sub.unsubscribe();
  } catch { /* best effort */ }
}

/** Settings row: turn activity reminders (push notifications for timed, assigned activities) on or off for this device. */
export function PushToggle() {
  const [state, setState] = useState<"loading" | "unsupported" | "denied" | "off" | "on">("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      if (!supported()) { if (live) setState("unsupported"); return; }
      if (Notification.permission === "denied") { if (live) setState("denied"); return; }
      const reg = await navigator.serviceWorker.getRegistration("/");
      const sub = await reg?.pushManager.getSubscription();
      if (live) setState(sub && Notification.permission === "granted" ? "on" : "off");
    })();
    return () => { live = false; };
  }, []);

  async function enable() {
    setBusy(true); setError(null);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { setState(perm === "denied" ? "denied" : "off"); return; }
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID!) });
      const { error } = await createClient().rpc("save_push_subscription", { p_endpoint: sub.endpoint, p_p256dh: b64(sub.getKey("p256dh")), p_auth: b64(sub.getKey("auth")) });
      if (error) { await sub.unsubscribe(); throw error; }
      setState("on");
    } catch { setError("Couldn't turn on reminders. Please try again."); }
    finally { setBusy(false); }
  }
  async function disable() {
    setBusy(true); setError(null);
    await removePushOnThisDevice();
    setState("off"); setBusy(false);
  }

  const on = state === "on";
  const hint = state === "unsupported" ? "Not supported on this browser. On iPhone, add Homify to the Home Screen first."
    : state === "denied" ? "Blocked in your browser settings. Allow notifications for this site to turn on."
    : "Get a reminder when a timed activity assigned to you is due.";
  return (
    <li className="py-3.5">
      <div className="flex items-center gap-3">
        <BellRing className="size-5" aria-hidden />
        <div className="min-w-0 flex-1"><p className="text-sm font-medium">Activity Reminders</p><p className="text-[11px] text-ink-2">{hint}</p></div>
        <button role="switch" aria-checked={on} aria-label="Activity reminders on this device" disabled={busy || state === "loading" || state === "unsupported" || state === "denied"} onClick={on ? disable : enable}
          className={cn("relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50", on ? "bg-brand" : "bg-outline/50")}>
          <span className={cn("absolute top-0.5 size-6 rounded-full bg-white shadow transition-all", on ? "left-[22px]" : "left-0.5")} />
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
    </li>
  );
}
