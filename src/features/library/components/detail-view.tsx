"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Folder as FolderIcon, MoreVertical, PenLine, Share2, Users } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useCopy } from "@/lib/use-copy";
import { categoryOf } from "../options";
import { coverOf, type Folder, type LibraryItem } from "../types";
import { useThumbnailBackfill } from "../use-thumbnail-backfill";
import { FolderSheet } from "./folder-sheet";
import type { Detail } from "../data";
import { AddMealSheet } from "@/features/meal/components/add-sheet";
import type { RecipeOption } from "@/features/meal/types";
import { SaveSheet } from "./save-sheet";
import { Thumb } from "./thumb";

export function DetailView({ item, detail, folders: initialFolders, saved, canManage, householdId, userId, today, openEdit }: { openEdit?: boolean; item: LibraryItem; detail: Detail; folders: Folder[]; userId: string; saved: string; canManage: boolean; householdId: string; today: string }) {
  const router = useRouter();
  const { copied, copy } = useCopy();
  const [notes, setNotes] = useState(item.notes ?? "");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(notes);
  const [menu, setMenu] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [folders, setFolders] = useState(initialFolders);
  const [folderId, setFolderId] = useState(item.folderId);
  const [moving, setMoving] = useState(false);
  const [editingItem, setEditingItem] = useState(!!openEdit && canManage);
  const [category, setCategory] = useState(item.category);
  const [found, setFound] = useState<string | null>(null); // thumbnail fetched after this page loaded
  useThumbnailBackfill([item], canManage, (_id, url) => setFound(url));
  const folder = folders.find((f) => f.id === folderId);
  const cat = categoryOf(category);
  useEffect(() => { if (openEdit) window.history.replaceState(null, "", `/articles/${item.id}`); }, [openEdit, item.id]); // drop ?edit=1 so a refresh does not reopen the sheet
  const recipe: RecipeOption = { id: item.id, title: item.title, servings: item.servings, ingredients: detail.ingredients };
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function share() {
    if (!item.sourceUrl) return;
    if (navigator.share) { try { await navigator.share({ title: item.title, url: item.sourceUrl }); } catch { /* cancelled */ } } else await copy("share", item.sourceUrl);
  }
  async function saveNotes() {
    setBusy(true); setError(null);
    const value = draft.trim().slice(0, 1000);
    const { error } = await createClient().from("contents").update({ description: value || null }).eq("id", item.id);
    setBusy(false);
    if (error) { setError("Couldn't save the note. Please try again."); return; }
    setNotes(value); setEditing(false);
  }
  async function remove() {
    setBusy(true); setError(null);
    const { error } = await createClient().from("contents").delete().eq("id", item.id);
    if (error) { setError("Couldn't delete this item. Please try again."); setBusy(false); return; }
    router.push("/articles"); router.refresh();
  }

  return (
    <div className="min-h-dvh bg-canvas pb-28">
      <header className="flex items-center justify-between px-4 pt-3">
        <div className="flex items-center gap-1"><button aria-label="Back" onClick={() => router.push("/articles")} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-sunken"><ArrowLeft className="size-6" aria-hidden /></button><h1 className="text-[17px] font-bold tracking-[-0.425px]">Detail</h1></div>
        <div className="flex items-center">
          {item.sourceUrl && <button aria-label={copied === "share" ? "Link copied" : "Share link"} onClick={share} className="inline-flex size-10 items-center justify-center rounded-full"><Share2 className="size-5" aria-hidden /></button>}
          {canManage && <button aria-label="More options" onClick={() => setMenu(true)} className="inline-flex size-10 items-center justify-center rounded-full"><MoreVertical className="size-5" aria-hidden /></button>}
        </div>
      </header>

      <main className="mt-2 flex flex-col gap-4 px-4">
        <section className="overflow-hidden rounded-lg bg-card shadow-card">
          <div className="relative">
            <Thumb platform={item.platform} category={category} src={coverOf(item) ?? found} className="h-52 w-full" />
            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-bold shadow-card"><span aria-hidden className="size-1.5 rounded-full bg-ink" />{[item.platform, cat?.name ?? category].filter(Boolean).join(" • ")}</span>
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white"><Users className="size-3" aria-hidden />Family Library</span>
          </div>
          <div className="flex flex-col gap-3 p-4">
            <h2 className="text-xl leading-7 font-bold tracking-[-0.5px]">{item.title}</h2>
            <p className="text-xs text-ink-2">{saved}</p>
            {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 w-fit items-center gap-1.5 rounded-full bg-sunken px-4 text-xs font-bold">Open Original Link<ArrowUpRight className="size-3.5" aria-hidden /></a>}
            {canManage || folder ? <button disabled={!canManage} onClick={() => setMoving(true)} className="inline-flex h-9 w-fit items-center gap-1.5 rounded-full bg-mint/40 px-4 text-xs font-bold text-on-mint"><FolderIcon className="size-3.5" aria-hidden />{folder ? folder.name : cat?.name ?? "Pindahkan ke folder"}</button> : null}
            {item.tags.length > 0 && <ul className="flex flex-wrap gap-2">{item.tags.map((t) => <li key={t} className="rounded-full bg-peach/60 px-3 py-1 text-xs font-semibold text-peach-strong">#{t}</li>)}</ul>}
          </div>
        </section>

        {detail.ingredients.length > 0 && (
          <section aria-labelledby="ing-h" className="rounded-lg bg-card p-4 shadow-card">
            <h2 id="ing-h" className="text-[15px] font-bold">{category === "Parenting" ? "Prepared" : "Ingredients"}{item.servings ? <span className="ml-2 rounded-full bg-mint/60 px-2 py-0.5 text-[11px] font-bold text-on-mint">{item.servings} Porsi</span> : null}</h2>
            <ul className="mt-3 flex flex-col gap-2">{detail.ingredients.map((g, i) => <li key={i} className="flex items-start gap-2 rounded-md bg-canvas-alt px-3 py-2.5 text-[13px] leading-5"><span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />{g.text}</li>)}</ul>
          </section>
        )}
        {detail.steps.length > 0 && (
          <section aria-labelledby="steps-h" className="rounded-lg bg-card p-4 shadow-card">
            <h2 id="steps-h" className="text-[15px] font-bold">{category === "Parenting" ? "Key points" : "Steps"}</h2>
            <ol className="mt-3 flex flex-col gap-3">{detail.steps.map((t, i) => <li key={i} className="flex items-start gap-3 text-[13px] leading-5"><span aria-hidden className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-mint/60 text-xs font-bold text-on-mint">{i + 1}</span><span className="pt-0.5">{t}</span></li>)}</ol>
          </section>
        )}

        <section aria-labelledby="notes-h" className="rounded-lg bg-card p-4 shadow-card">
          <div className="flex items-center justify-between">
            <h2 id="notes-h" className="flex items-center gap-2 text-[15px] font-bold"><PenLine className="size-[18px] text-peach-strong" aria-hidden />Personal Notes</h2>
            {canManage && !editing && <button onClick={() => { setDraft(notes); setEditing(true); }} className="text-xs font-bold text-brand">{notes ? "Edit" : "Add"}</button>}
          </div>
          {editing ? (
            <div className="mt-3 flex flex-col gap-2">
              <textarea value={draft} maxLength={1000} rows={4} aria-label="Personal notes" onChange={(e) => setDraft(e.target.value)} className="w-full resize-none rounded-md bg-canvas-alt px-4 py-3 text-[13px] outline-none ring-1 ring-outline/30 focus-visible:ring-2 focus-visible:ring-brand" />
              {error && <p role="alert" className="text-xs font-semibold text-danger">{error}</p>}
              <div className="flex gap-2"><Button variant="tonal" full onClick={() => setEditing(false)}>Cancel</Button><Button full disabled={busy} onClick={saveNotes}>{busy ? "Saving…" : "Save"}</Button></div>
            </div>
          ) : (
            <p className="mt-3 rounded-md bg-canvas-alt p-3 text-[13px] leading-5 text-ink-2">{notes || "No notes yet."}</p>
          )}
        </section>
      </main>

      {canManage && (
        <div className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-[430px] border-t border-outline/20 bg-white/90 px-4 py-3 backdrop-blur">
          <div className="flex gap-3"><Button href={`/activity-plan/new?content=${item.id}`} variant="tonal" size="lg" full>+ Add to Activity</Button>{category === "Recipes" && <Button size="lg" full onClick={() => setPlanning(true)}>+ Add to Meal Plan</Button>}</div>
        </div>
      )}

      {moving && <FolderSheet householdId={householdId} userId={userId} folders={folders} item={{ id: item.id, folderId, category }} onClose={() => setMoving(false)} onCreated={(f) => setFolders((p) => [...p, f])} onMoved={(fid, c) => { setFolderId(fid); setCategory(c); }} />}
      {planning && <AddMealSheet householdId={householdId} day={today} mode="library" recipes={[recipe]} recipe={recipe} onClose={() => setPlanning(false)} onSaved={(d) => router.push(`/meal-plan?d=${d}`)} />}
      {editingItem && <SaveSheet householdId={householdId} userId={userId} existing={[]} editing={{ item: { ...item, category, folderId }, detail }} onClose={() => setEditingItem(false)} onSaved={(saved) => { setCategory(saved.category); setEditingItem(false); router.refresh(); }} />}
      {menu && (
        <BottomSheet title="Options" onClose={() => setMenu(false)}>
          <SheetBody><button onClick={() => { setMenu(false); setEditingItem(true); }} className="mb-4 flex w-full items-center gap-3 rounded-lg border border-outline/40 bg-canvas-alt p-3 text-left text-sm font-semibold"><PenLine className="size-5 text-brand" aria-hidden />Edit artikel</button><p className="text-sm text-ink-2">Delete “{item.title}” from your library? Activities that use it keep working, but lose the attached link.</p>{error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}</SheetBody>
          <SheetFooter><div className="flex gap-3"><Button variant="tonal" size="lg" full onClick={() => setMenu(false)}>Cancel</Button><Button variant="warning" size="lg" full disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete"}</Button></div></SheetFooter>
        </BottomSheet>
      )}
    </div>
  );
}
