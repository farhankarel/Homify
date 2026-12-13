"use client";

import { useState } from "react";
import { Link2, Plus, X } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { CATEGORIES, PLATFORMS, detectPlatform, validUrl, type Platform } from "../options";
import type { LibraryItem } from "../types";

const field = "w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 placeholder:text-ink-3 focus-visible:ring-2 focus-visible:ring-brand";

/** Figma "Save New Inspiration". Platform comes from the link's host; title is typed (no server-side link scraping is available). */
export function SaveSheet({ householdId, userId, existing, onSaved, onClose }: { householdId: string; userId: string; existing: LibraryItem[]; onSaved: (i: LibraryItem) => void; onClose: () => void }) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0].name);
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const urlOk = validUrl(url);
  const detected = urlOk ? detectPlatform(url) : null;
  const shown = platform ?? detected;
  const valid = urlOk && title.trim().length > 0;

  async function paste() {
    try { const t = (await navigator.clipboard.readText()).trim(); if (t) { setUrl(t); setPlatform(null); } } catch { /* clipboard blocked: type it */ }
  }
  function addTag(e: React.FormEvent) {
    e.preventDefault();
    const t = (tagDraft ?? "").trim().replace(/^#+/, "").replace(/\s+/g, "").slice(0, 24);
    if (t && tags.length < 8 && !tags.some((x) => x.toLowerCase() === t.toLowerCase())) setTags((p) => [...p, t]);
    setTagDraft(null);
  }
  async function save() {
    if (!valid || busy) return;
    const clean = url.trim();
    if (existing.some((i) => i.sourceUrl === clean)) { setError("This link is already in your library."); return; }
    setBusy(true); setError(null);
    const row = { household_id: householdId, title: title.trim().slice(0, 120), source_url: clean, platform: shown ?? "Website", category, tags, description: notes.trim().slice(0, 1000) || null, created_by: userId };
    const { data, error } = await createClient().from("contents").insert(row).select("id, created_at").single();
    if (error) { setError("Couldn't save to your library. Please try again."); setBusy(false); return; }
    onSaved({ id: data.id, title: row.title, sourceUrl: clean, platform: row.platform, category, tags, notes: row.description, createdAt: data.created_at });
  }

  return (
    <BottomSheet title="Save New Inspiration" onClose={onClose}>
      <SheetBody>
        <label htmlFor="lib-url" className="text-[13px] font-bold">Source Link</label>
        <div className="mt-2 flex items-center gap-2 rounded-lg bg-canvas-alt p-2 pl-3 ring-1 ring-outline/30">
          <Link2 className="size-5 shrink-0 text-ink-2" aria-hidden />
          <input id="lib-url" value={url} inputMode="url" aria-invalid={!!url && !urlOk} onChange={(e) => { setUrl(e.target.value); setPlatform(null); }} placeholder="https://…" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-ink-3" />
          <button onClick={paste} className="h-8 shrink-0 rounded-full bg-mint/60 px-3 text-xs font-bold text-on-mint">Paste</button>
        </div>
        {url && !urlOk && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-danger">Enter a full link starting with https://</p>}
        <div role="radiogroup" aria-label="Platform" className="mt-2 flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <button key={p} role="radio" aria-checked={shown === p} onClick={() => setPlatform(p)} className={cn("inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold", shown === p ? "bg-mint/60 text-on-mint" : "bg-sunken text-ink-2")}>
              {shown === p && <span aria-hidden className="size-1.5 rounded-full bg-brand" />}{p}
            </button>
          ))}
        </div>

        <label htmlFor="lib-title" className="mt-4 block text-[13px] font-bold">Title</label>
        <input id="lib-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Cara Membuat Ayam Goreng Mentega" className={`${field} mt-2`} />

        <p className="mt-4 text-[13px] font-bold">Category</p>
        <div role="radiogroup" aria-label="Category" className="mt-2 grid grid-cols-2 gap-2">
          {CATEGORIES.map((c) => {
            const on = category === c.name; const Icon = c.icon;
            return <button key={c.name} role="radio" aria-checked={on} onClick={() => setCategory(c.name)} className={cn("flex h-12 items-center gap-2 rounded-full px-4 text-[13px] font-semibold", on ? "bg-brand text-white" : "bg-sunken text-ink-2")}><Icon className="size-4" aria-hidden />{c.name}</button>;
          })}
        </div>

        <p className="mt-4 text-[13px] font-bold">Tags</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {tags.map((t) => (
            <span key={t} className="inline-flex h-8 items-center gap-1 rounded-full bg-peach/60 pr-1.5 pl-3 text-xs font-semibold text-peach-strong">#{t}<button aria-label={`Remove tag ${t}`} onClick={() => setTags((p) => p.filter((x) => x !== t))} className="inline-flex size-5 items-center justify-center rounded-full"><X className="size-3" aria-hidden /></button></span>
          ))}
          {tagDraft === null ? (
            tags.length < 8 && <button onClick={() => setTagDraft("")} className="inline-flex h-8 items-center gap-1 rounded-full border border-dashed border-outline px-3 text-xs font-semibold"><Plus className="size-3" aria-hidden />Add Tag</button>
          ) : (
            <form onSubmit={addTag} className="flex gap-1"><input autoFocus aria-label="New tag" value={tagDraft} maxLength={24} onChange={(e) => setTagDraft(e.target.value)} onBlur={addTag} className="h-8 w-28 rounded-full bg-canvas-alt px-3 text-xs outline-none ring-1 ring-outline/40" /></form>
          )}
        </div>

        <label htmlFor="lib-notes" className="mt-4 block text-[13px] font-bold">Personal Notes</label>
        <textarea id="lib-notes" value={notes} maxLength={1000} rows={3} onChange={(e) => setNotes(e.target.value)} placeholder="Add personal notes, tips, or family preferences…" className={`${field} mt-2 resize-none`} />
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter><Button size="lg" full disabled={!valid || busy} onClick={save}>{busy ? "Saving…" : "Save to Library"}</Button></SheetFooter>
    </BottomSheet>
  );
}
