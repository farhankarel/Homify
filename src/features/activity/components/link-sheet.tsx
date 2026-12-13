"use client";

import { useState } from "react";
import { Check, Link2, Newspaper } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { ActivityLink, LibraryOption } from "../types";

export function validUrl(v: string) {
  try { const u = new URL(v.trim()); return u.protocol === "https:" || u.protocol === "http:"; } catch { return false; }
}

/** Figma "Attach Inspiration or Link" sheet: paste a URL, or pick something already saved in My Library. */
export function LinkSheet({ library, value, onApply, onClose }: { library: LibraryOption[]; value: ActivityLink | null; onApply: (v: ActivityLink | null) => void; onClose: () => void }) {
  const [url, setUrl] = useState(value?.kind === "url" ? value.url : "");
  const [pick, setPick] = useState<string | null>(value?.kind === "library" ? value.id : null);
  const urlOk = validUrl(url);

  async function paste() {
    try { const t = await navigator.clipboard.readText(); if (t) { setUrl(t.trim()); setPick(null); } } catch { /* clipboard blocked: user can type it */ }
  }
  const canApply = (urlOk && !pick) || !!pick;

  return (
    <BottomSheet title="Lampirkan Inspirasi atau Tautan" onClose={onClose}>
      <SheetBody>
        <div className="flex items-center gap-2 rounded-lg bg-canvas-alt p-2 pl-3 ring-1 ring-outline/40">
          <Link2 className="size-5 shrink-0 text-ink-2" aria-hidden />
          <input value={url} onChange={(e) => { setUrl(e.target.value); if (e.target.value) setPick(null); }} inputMode="url" aria-label="URL tautan" aria-invalid={!!url && !urlOk}
            placeholder="Tempel URL TikTok, YouTube, atau artikel…" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-3" />
          <button onClick={paste} className="h-8 shrink-0 rounded-full bg-sunken px-3 text-xs font-bold">Tempel</button>
        </div>
        {url && !urlOk && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-danger">Masukkan tautan lengkap yang diawali https://</p>}

        <div className="mt-5 flex items-baseline justify-between">
          <h3 className="text-[15px] font-bold">Dari Library Saya</h3>
          <span className="text-[11px] text-ink-2">{library.length} tersimpan</span>
        </div>
        <ul className="mt-3 flex flex-col gap-2.5">
          {library.map((c) => {
            const on = pick === c.id;
            return (
              <li key={c.id}>
                <button aria-pressed={on} onClick={() => { setPick(on ? null : c.id); setUrl(""); }} className={cn("flex w-full items-center gap-3 rounded-lg border p-2.5 text-left", on ? "border-2 border-brand bg-mint/30" : "border-outline/40 bg-card")}>
                  <span className="inline-flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-sunken text-ink-2">
                    {c.thumbnail ? <span role="img" aria-hidden className="size-full bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(c.thumbnail)})` }} /> : <Newspaper className="size-6" aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{c.title}</span>
                    <span className="block text-[11px] text-ink-2">{[c.platform, c.category].filter(Boolean).join(" • ") || "Tersimpan"}</span>
                  </span>
                  <span className={cn("inline-flex size-6 items-center justify-center rounded-full border", on ? "border-brand bg-brand text-white" : "border-outline/60")}>{on && <Check className="size-4" strokeWidth={3} aria-hidden />}</span>
                </button>
              </li>
            );
          })}
          {library.length === 0 && <li className="py-6 text-center text-sm text-ink-2">Library Anda masih kosong. Tempel tautan di atas untuk melampirkannya.</li>}
        </ul>
      </SheetBody>
      <SheetFooter>
        <div className="flex flex-col gap-2">
          <Button size="lg" full disabled={!canApply} onClick={() => onApply(pick ? { kind: "library", id: pick } : { kind: "url", url: url.trim() })}>Lampirkan ke Aktivitas</Button>
          {value && <button onClick={() => onApply(null)} className="h-9 text-xs font-bold text-danger">Hapus tautan terlampir</button>}
        </div>
      </SheetFooter>
    </BottomSheet>
  );
}
