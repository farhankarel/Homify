"use client";

import { useState } from "react";
import { Check, Folder as FolderIcon, FolderPlus, Inbox } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import type { Folder } from "../types";

/**
 * Create a folder and/or move an article into one. With `item` it lists the folders ("Tanpa folder" = unfiled) and moves on tap;
 * without `item` it only creates a folder. Creating while moving files the article straight into the new folder.
 */
export function FolderSheet({ householdId, userId, folders, item, onCreated, onMoved, onClose }: {
  householdId: string; userId: string; folders: Folder[]; item?: { id: string; folderId: string | null };
  onCreated: (f: Folder) => void; onMoved?: (folderId: string | null) => void; onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clean = name.trim().slice(0, 40);

  async function move(folderId: string | null) {
    if (!item) return;
    setBusy(true); setError(null);
    const { error } = await createClient().from("contents").update({ folder_id: folderId }).eq("id", item.id);
    setBusy(false);
    if (error) { setError("Gagal memindahkan. Coba lagi."); return; }
    onMoved?.(folderId); onClose();
  }
  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!clean || busy) return;
    if (folders.some((f) => f.name.trim().toLowerCase() === clean.toLowerCase())) { setError("Nama folder sudah ada."); return; }
    setBusy(true); setError(null);
    const { data, error } = await createClient().from("library_folders").insert({ household_id: householdId, name: clean, created_by: userId }).select("id, name").single();
    if (error) { setError(error.code === "23505" ? "Nama folder sudah ada." : "Gagal membuat folder. Coba lagi."); setBusy(false); return; }
    const f = { id: data.id as string, name: data.name as string };
    onCreated(f);
    setName("");
    if (item) { await move(f.id); return; }
    setBusy(false); onClose();
  }

  const row = "flex w-full items-center gap-3 rounded-lg border p-3 text-left";
  return (
    <BottomSheet title={item ? "Pindahkan ke Folder" : "Folder Baru"} onClose={onClose}>
      <SheetBody>
        {item && (
          <ul className="mb-4 flex max-h-60 flex-col gap-2 overflow-y-auto">
            <li><button disabled={busy} onClick={() => move(null)} className={cn(row, item.folderId === null ? "border-brand bg-mint/30" : "border-outline/40 bg-canvas-alt")}><Inbox className="size-5 text-ink-2" aria-hidden /><span className="flex-1 text-sm font-semibold">Tanpa folder</span>{item.folderId === null && <Check className="size-5 text-brand" aria-hidden />}</button></li>
            {folders.map((f) => (
              <li key={f.id}><button disabled={busy} onClick={() => move(f.id)} className={cn(row, item.folderId === f.id ? "border-brand bg-mint/30" : "border-outline/40 bg-canvas-alt")}><FolderIcon className="size-5 text-brand" aria-hidden /><span className="flex-1 truncate text-sm font-semibold">{f.name}</span>{item.folderId === f.id && <Check className="size-5 text-brand" aria-hidden />}</button></li>
            ))}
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
