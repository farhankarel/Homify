"use client";

import { useState } from "react";
import { Check, Copy, Smartphone } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useOrigin } from "@/lib/use-origin";
import { WIDGET_SCRIPT } from "../widget-script";

/** Settings row: creates a personal token and hands out the Scriptable script so the iPhone widget can read today's activities. */
export function WidgetRow() {
  const origin = useOrigin();
  const [open, setOpen] = useState(false);
  const [script, setScript] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setBusy(true); setError(null); setCopied(false);
    const { data, error } = await createClient().rpc("create_widget_token");
    setBusy(false);
    if (error || typeof data !== "string") { setError("Gagal membuat token. Coba lagi."); return; }
    setScript(WIDGET_SCRIPT.replace("__URL__", `${origin}/api/widget`).replace("__TOKEN__", data).replace("__HOME__", `${origin}/home`));
  }
  async function revoke() {
    setBusy(true); setError(null);
    const { error } = await createClient().rpc("revoke_widget_token");
    setBusy(false);
    if (error) { setError("Gagal mencabut token."); return; }
    setScript(null);
  }
  async function copy() {
    if (!script) return;
    try { await navigator.clipboard.writeText(script); setCopied(true); } catch { setError("Tidak bisa menyalin. Tekan lama teks skrip lalu salin."); }
  }

  return (
    <li>
      <button onClick={() => { setOpen(true); setError(null); }} className="flex w-full items-center gap-3 py-3.5 text-left text-sm font-medium"><Smartphone className="size-5" aria-hidden /><span className="flex-1">Widget iPhone (Scriptable)</span></button>
      {open && (
        <BottomSheet title="Widget iPhone" onClose={() => setOpen(false)}>
          <SheetBody>
            <ol className="list-decimal space-y-1.5 pl-5 text-[13px] text-ink-2">
              <li>Pasang aplikasi gratis <b>Scriptable</b> dari App Store.</li>
              <li>Tekan <b>Buat token &amp; skrip</b>, lalu <b>Salin skrip</b>.</li>
              <li>Di Scriptable: <b>+</b> → tempel skrip → beri nama “Homify”.</li>
              <li>Layar utama → tahan → <b>+</b> → Scriptable → pilih ukuran → ketuk widget → <i>Script</i>: Homify.</li>
            </ol>
            <p className="mt-3 text-[11px] text-ink-3">Token pribadi hanya bisa membaca aktivitas hari ini dan bintang mingguan keluarga Anda. Jangan dibagikan; token baru membatalkan yang lama.</p>
            {script && <textarea readOnly value={script} aria-label="Skrip Scriptable" rows={6} onFocus={(e) => e.currentTarget.select()} className="mt-3 w-full rounded-md bg-canvas-alt p-3 font-mono text-[11px] outline-none ring-1 ring-outline/30" />}
            {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
          </SheetBody>
          <SheetFooter>
            <div className="flex flex-col gap-2">
              {script
                ? <Button size="lg" full onClick={copy}>{copied ? <><Check className="size-5" aria-hidden />Tersalin</> : <><Copy className="size-5" aria-hidden />Salin skrip</>}</Button>
                : <Button size="lg" full disabled={busy || !origin} onClick={create}>{busy ? "Membuat…" : "Buat token & skrip"}</Button>}
              <button disabled={busy} onClick={revoke} className="h-9 text-xs font-bold text-danger">Cabut token (matikan widget)</button>
            </div>
          </SheetFooter>
        </BottomSheet>
      )}
    </li>
  );
}
