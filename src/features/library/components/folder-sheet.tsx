"use client";

import { useState } from "react";
import { Check, Folder as FolderIcon, FolderPlus } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { CATEGORIES } from "../options";
import type { Folder } from "../types";

/**
 * Library folders are the tiles on the Library page: the four built-in ones (Recipes, Kids Learning, … = the item's category)
 * plus the household's own folders. With `item` this lists them all and moves the item on tap; without it, it only creates a folder.
 * Moving to a built-in folder sets the category (and leaves any custom folder); moving to a custom folder sets `folder_id`.
 */
export function FolderSheet({ householdId, userId, folders, item, onCreated, onMoved, onClose }: {
  householdId: string; userId: string; folders: Folder[]; item?: { id: string; folderId: string | null; category: string | null };
  onCreated: (f: Folder) => void; onMoved?: (folderId: string | null, category: string | null) => void; onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clean = name.trim().slice(0, 40);
  const reserved = (n: string) => [...CATEGORIES.map((c) => c.name), ...folders.map((f) => f.name)].some((x) => x.trim().toLowerCase() === n.trim().toLowerCase());

  async function moveTo(target: { folderId: string } | { category: string }) {
    if (!item) return;
    setBusy(true); setError(null);
    const patch = "folderId" in target ? { folder_id: target.folderId } : { folder_id: null, category: target.category };
    const { error } = await createClient().from("contents").update(patch).eq("id", item.id);
    setBusy(false);
    if (error) { setError("Gagal memindahkan. Coba lagi."); return; }
    onMoved?.("folderId" in target ? target.folderId : null, "category" in target ? target.category : item.category); onClose();
  }
  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!clean || busy) return;
    if (reserved(clean)) { setError("Nama folder sudah ada."); return; }
    setBusy(true); setError(null);
    const { data, error } = await createClient().from("library_folders").insert({ household_id: householdId, name: clean, created_by: userId }).select("id, name").single();
    if (error) { setError(error.code === "23505" ? "Nama folder sudah ada." : "Gagal membuat folder. Coba lagi."); setBusy(false); return; }
    const f = { id: data.id as string, name: data.name as string };
    onCreated(f);
    setName("");
    if (item) { await moveTo({ folderId: f.id }); return; }
    setBusy(false); onClose();
  }

  const row = "flex w-full items-center gap-3 rounded-lg border p-3 text-left";
  const current = item?.folderId ?? item?.category ?? null;
  return (
    <BottomSheet title={item ? "Pindahkan ke Folder" : "Folder Baru"} onClose={onClose}>
      <SheetBody>
        {item && (
          <ul className="mb-4 flex max-h-72 flex-col gap-2 overflow-y-auto">
            {CATEGORIES.map((c) => { const on = current === c.name; return (
              <li key={c.name}><button disabled={busy} onClick={() => moveTo({ category: c.name })} className={cn(row, on ? "border-brand bg-mint/30" : "border-outline/40 bg-canvas-alt")}><c.icon className="size-5 text-brand" aria-hidden /><span className="flex-1 text-sm font-semibold">{c.name}</span>{on && <Check className="size-5 text-brand" aria-hidden />}</button></li>
            ); })}
            {folders.map((f) => { const on = current === f.id; return (
              <li key={f.id}><button disabled={busy} onClick={() => moveTo({ folderId: f.id })} className={cn(row, on ? "border-brand bg-mint/30" : "border-outline/40 bg-canvas-alt")}><FolderIcon className="size-5 text-brand" aria-hidden /><span className="flex-1 truncate text-sm font-semibold">{f.name}</span>{on && <Check className="size-5 text-brand" aria-hidden />}</button></li>
            ); })}
          </ul>
        )}
        <form id="folder-form" onSubmit={create}>
          <label htmlFor="folder-name" className="text-[13px] font-bold">{item ? "Atau buat folder baru" : "Nama folder"}</label>
          <input id="folder-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g., Menu Lebaran" className="mt-2 w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 placeholder:text-ink-3 focus-visible:ring-2 focus-visible:ring-brand" />
        </form>
        {error && <p role="alert" className="mt-2 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter><Button type="submit" form="folder-form" size="lg" full disabled={!clean || busy}><FolderPlus className="size-5" aria-hidden />{busy ? "Menyimpan…" : item ? "Buat & Pindahkan" : "Buat Folder"}</Button></SheetFooter>
    </BottomSheet>
  );
}
