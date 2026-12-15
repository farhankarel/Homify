"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Link2, Plus, Sparkles, X } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { CATEGORIES, FIELD_LABELS, PLATFORMS, detectPlatform, validUrl, type Platform } from "../options";
import { parseIngredient, splitLines } from "../parse";
import { Thumb } from "./thumb";
import type { Detail } from "../data";
import type { LibraryItem } from "../types";

const COVER_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

const field = "w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 placeholder:text-ink-3 focus-visible:ring-2 focus-visible:ring-brand";

/** Figma "Save New Inspiration" (Recipes / Kids Learning variants, same layout for all categories). Platform comes from the link host; the title is auto-detected from the link (best effort). Ingredients and steps are typed, one per line. */
export function SaveSheet({ householdId, userId, folderId = null, defaultCategory, existing, editing, onSaved, onClose }: { householdId: string; userId: string; folderId?: string | null; defaultCategory?: string | null; existing: LibraryItem[]; editing?: { item: LibraryItem; detail: Detail }; onSaved: (i: LibraryItem, detail?: Detail) => void; onClose: () => void }) {
  const edit = editing?.item;
  const editUrl = edit?.sourceUrl ?? null;
  const [url, setUrl] = useState(edit?.sourceUrl ?? "");
  const [platform, setPlatform] = useState<Platform | null>(edit?.platform && (PLATFORMS as readonly string[]).includes(edit.platform) ? (edit.platform as Platform) : null);
  const [title, setTitle] = useState(edit?.title ?? "");
  const [category, setCategory] = useState<string>(edit?.category ?? (CATEGORIES.some((c) => c.name === defaultCategory) ? defaultCategory! : CATEGORIES[0].name));
  const [tags, setTags] = useState<string[]>(edit?.tags ?? []);
  const [tagDraft, setTagDraft] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState(editing ? editing.detail.ingredients.map((g) => g.text).join("\n") : "");
  const [steps, setSteps] = useState(editing ? editing.detail.steps.join("\n") : "");
  const [servings, setServings] = useState<number | null>(edit?.servings ?? null);
  const [notes, setNotes] = useState(edit?.notes ?? "");
  const [detecting, setDetecting] = useState(false);
  const [autoTitle, setAutoTitle] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(edit?.thumbnail ?? null); // thumbnail of the link
  const [coverFile, setCoverFile] = useState<File | null>(null); // picture the user uploads (wins over the link thumbnail)
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [dropCover, setDropCover] = useState(false); // remove the uploaded picture
  const fileRef = useRef<HTMLInputElement>(null);
  const typedTitle = useRef(!!edit); // never overwrite a title the user already has
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const urlOk = validUrl(url);
  const detected = urlOk ? detectPlatform(url) : null;
  const shown = platform ?? detected;
  const valid = urlOk && title.trim().length > 0;
  const labels = FIELD_LABELS[category] ?? FIELD_LABELS.Recipes;

  // Best-effort title detection. A miss never blocks saving: the title stays typeable.
  useEffect(() => {
    if (!urlOk || (editUrl && url.trim() === editUrl)) return; // editing: only re-detect when the link changes
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setDetecting(true); setAutoTitle(null); setImage(null);
      try {
        const res = await fetch(`/api/link-title?url=${encodeURIComponent(url.trim())}`, { signal: ctrl.signal });
        const j = (await res.json()) as { title: string | null; image?: string | null };
        setAutoTitle(j.title); setImage(j.image ?? null);
        if (j.title && !typedTitle.current) setTitle(j.title);
      } catch { /* aborted or offline: manual title */ }
      if (!ctrl.signal.aborted) setDetecting(false);
    }, 600);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [url, urlOk, editUrl]);

  async function paste() {
    try { const t = (await navigator.clipboard.readText()).trim(); if (t) { setUrl(t); setPlatform(null); } } catch { /* clipboard blocked: type it */ }
  }
  function addTag(e: React.FormEvent) {
    e.preventDefault();
    const t = (tagDraft ?? "").trim().replace(/^#+/, "").replace(/\s+/g, "").slice(0, 24);
    if (t && tags.length < 8 && !tags.some((x) => x.toLowerCase() === t.toLowerCase())) setTags((p) => [...p, t]);
    setTagDraft(null);
  }
  function pickCover(f: File | undefined) {
    if (!f) return;
    if (!COVER_TYPES[f.type]) { setError("Gunakan gambar JPG, PNG, WebP atau GIF."); return; }
    if (f.size > 4 * 1024 * 1024) { setError("Ukuran gambar maksimal 4 MB."); return; }
    setError(null); setDropCover(false); setCoverFile(f);
    setCoverPreview((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(f); });
  }
  const uploaded = !dropCover && !coverFile ? edit?.cover ?? null : null;
  const shownImage = coverPreview ?? uploaded ?? image;

  async function save() {
    if (!valid || busy) return;
    const clean = url.trim();
    if (existing.some((i) => i.sourceUrl === clean && i.id !== edit?.id)) { setError("This link is already in your library."); return; }
    setBusy(true); setError(null);
    const supabase = createClient();
    const fields = { title: title.trim().slice(0, 120), source_url: clean, platform: shown ?? "Website", category, tags, description: notes.trim().slice(0, 1000) || null, servings, thumbnail_url: image };
    let id: string; let createdAt: string; let fid = folderId;
    if (edit) {
      const { error } = await supabase.from("contents").update(fields).eq("id", edit.id);
      if (error) { setError("Couldn't save your changes. Please try again."); setBusy(false); return; }
      id = edit.id; createdAt = edit.createdAt; fid = edit.folderId;
      await Promise.all([supabase.from("content_ingredients").delete().eq("content_id", id), supabase.from("content_steps").delete().eq("content_id", id)]);
    } else {
      const { data, error } = await supabase.from("contents").insert({ household_id: householdId, ...fields, folder_id: folderId, created_by: userId }).select("id, created_at").single();
      if (error) { setError("Couldn't save to your library. Please try again."); setBusy(false); return; }
      id = data.id as string; createdAt = data.created_at as string;
    }
    let cover: string | null | undefined = edit?.cover; // undefined/null = keep as is
    if (coverFile) {
      const path = `${householdId}/${id}-cover.${COVER_TYPES[coverFile.type]}`;
      const up = await supabase.storage.from("library-covers").upload(path, coverFile, { contentType: coverFile.type, upsert: true });
      if (up.error) setError("Tersimpan, tetapi gambar tidak bisa diunggah. Coba lagi dari Edit.");
      else {
        cover = `${supabase.storage.from("library-covers").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
        await supabase.from("contents").update({ cover_image: cover }).eq("id", id);
      }
    } else if (dropCover && edit?.cover) {
      cover = null;
      await supabase.from("contents").update({ cover_image: null }).eq("id", id);
    }
    // No upload: keep our own copy of the link's thumbnail (social CDN URLs expire). Best effort, never blocks for long.
    let thumb = image;
    if (!cover && (!edit || clean !== editUrl)) {
      try {
        const r = await Promise.race([
          fetch("/api/library-thumbnail", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) }).then((x) => x.json() as Promise<{ url: string | null }>),
          new Promise<null>((res) => setTimeout(() => res(null), 7000)),
        ]);
        if (r?.url) thumb = r.url;
      } catch { /* keep the remote url */ }
    }
    const parsed = splitLines(ingredients).slice(0, 60).map(parseIngredient);
    const ing = parsed.map((p, i) => ({ content_id: id, position: i, text: p.text, name: p.name.slice(0, 120), quantity: p.quantity, unit: p.unit }));
    const stpText = splitLines(steps).slice(0, 60).map((t) => t.slice(0, 600));
    const stp = stpText.map((t, i) => ({ content_id: id, position: i, instruction: t }));
    const [a, b] = await Promise.all([ing.length ? supabase.from("content_ingredients").insert(ing) : null, stp.length ? supabase.from("content_steps").insert(stp) : null]);
    if (a?.error || b?.error) setError("Saved, but the ingredients or steps couldn't be stored. Open the item to check.");
    onSaved({ id, title: fields.title, sourceUrl: clean, platform: fields.platform, category, tags, notes: fields.description, servings, folderId: fid, thumbnail: thumb, cover: cover ?? null, createdAt },
      { ingredients: parsed.map((p) => ({ text: p.text, name: p.name, quantity: p.quantity, unit: p.unit })), steps: stpText });
  }

  return (
    <BottomSheet title={edit ? "Edit Inspiration" : "Save New Inspiration"} onClose={onClose}>
      <SheetBody>
        <p className="text-[13px] font-bold">Category</p>
        <div role="radiogroup" aria-label="Category" className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1">
          {CATEGORIES.map((c) => {
            const on = category === c.name; const Icon = c.icon;
            return <button key={c.name} role="radio" aria-checked={on} onClick={() => setCategory(c.name)} className={cn("flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[13px] font-semibold", on ? "bg-brand text-white" : "bg-sunken text-ink-2")}><Icon className="size-4" aria-hidden />{c.name}</button>;
          })}
        </div>

        <label htmlFor="lib-url" className="mt-4 block text-[13px] font-bold">Source Link</label>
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

        {urlOk && (
          <div aria-live="polite" className="mt-4 flex items-center gap-3 rounded-lg bg-mint/30 p-3 ring-1 ring-brand/15">
            <Thumb platform={shown} category={category} src={shownImage} className="size-14 shrink-0 rounded-md" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold">{detecting ? "Detecting title…" : autoTitle ?? (edit ? edit.title : "Title not detected")}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-2">{autoTitle && <Sparkles className="size-3 text-brand" aria-hidden />}{shown}{autoTitle ? " • Auto-detected" : !detecting ? " • Type the title below" : ""}{shownImage ? " • Gambar" : ""}</p>
            </div>
          </div>
        )}

        <p className="mt-4 text-[13px] font-bold">Gambar</p>
        <div className="mt-2 flex items-center gap-3">
          <Thumb platform={shown} category={category} src={shownImage} className="size-16 shrink-0 rounded-md" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-sunken px-4 text-xs font-bold text-ink-2"><ImagePlus className="size-4" aria-hidden />Upload gambar</button>
            {(coverFile || uploaded) && <button type="button" onClick={() => { setCoverFile(null); setCoverPreview(null); setDropCover(true); }} className="inline-flex h-9 items-center rounded-full px-3 text-xs font-bold text-danger">Hapus gambar</button>}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => { pickCover(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
        <p className="mt-1.5 text-[11px] text-ink-3">Tanpa upload, gambar diambil dari thumbnail link (jika tersedia).</p>

        <label htmlFor="lib-title" className="mt-4 block text-[13px] font-bold">Judul</label>
        <input id="lib-title" value={title} maxLength={120} onChange={(e) => { typedTitle.current = true; setTitle(e.target.value); }} placeholder="Judul" className={`${field} mt-2`} />
        <label htmlFor="lib-ing" className="mt-4 block text-[13px] font-bold">{labels.ingredients} <span className="font-medium text-ink-3">(satu per baris, opsional)</span></label>
        <textarea id="lib-ing" value={ingredients} maxLength={3000} rows={3} onChange={(e) => setIngredients(e.target.value)} placeholder={`${labels.ingredients}\n2 siung bawang putih`} className={`${field} mt-2 resize-none`} />
        <div className="mt-4 flex items-center justify-between"><label htmlFor="lib-servings" className="text-[13px] font-bold">Porsi <span className="font-medium text-ink-3">(opsional)</span></label><input id="lib-servings" type="number" inputMode="numeric" min={1} max={50} value={servings ?? ""} onChange={(e) => { const n = Math.floor(Number(e.target.value)); setServings(e.target.value && n >= 1 && n <= 50 ? n : null); }} placeholder="4" className="h-10 w-20 rounded-full bg-canvas-alt px-3 text-center text-[13px] outline-none ring-1 ring-outline/30 focus-visible:ring-2 focus-visible:ring-brand" /></div>
        <label htmlFor="lib-steps" className="mt-4 block text-[13px] font-bold">{labels.steps} <span className="font-medium text-ink-3">(satu per baris, opsional)</span></label>
        <textarea id="lib-steps" value={steps} maxLength={6000} rows={3} onChange={(e) => setSteps(e.target.value)} placeholder={labels.steps} className={`${field} mt-2 resize-none`} />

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
      <SheetFooter><Button size="lg" full disabled={!valid || busy} onClick={save}>{busy ? "Saving…" : edit ? "Save Changes" : "Save to Library"}</Button></SheetFooter>
    </BottomSheet>
  );
}
