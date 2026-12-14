"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, Folder as FolderIcon, FolderInput, FolderPlus, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { CATEGORIES, categoryOf } from "../options";
import { savedLabel } from "../format";
import type { Folder, LibraryItem } from "../types";
import { FolderSheet } from "./folder-sheet";
import { SaveSheet } from "./save-sheet";
import { Thumb } from "./thumb";

export function LibraryView({ householdId, userId, initial, folders: initialFolders, today, canManage, openNew }: { householdId: string; userId: string; initial: LibraryItem[]; folders: Folder[]; today: string; canManage: boolean; openNew?: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [category, setCategory] = useState<string | null>(null);
  const [folders, setFolders] = useState(initialFolders);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [folderSheet, setFolderSheet] = useState<null | "new" | LibraryItem>(null);
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const [saving, setSaving] = useState(!!openNew && canManage);
  useEffect(() => { if (openNew) window.history.replaceState(null, "", "/articles"); }, [openNew]); // drop ?add=1 so a refresh does not reopen the sheet

  const needle = q.trim().toLowerCase();
  const filtered = items.filter((i) => (!category || i.category === category) && (!folderId || i.folderId === folderId) && (!needle || [i.title, i.notes ?? "", ...i.tags].some((s) => s.toLowerCase().includes(needle))));
  const list = all || category || folderId || needle ? filtered : filtered.slice(0, 3);

  return (
    <main className="px-4 pt-3 pb-28">
      <header className="relative flex h-10 items-center">
        <button aria-label="Back" onClick={() => router.push("/home")} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-sunken"><ArrowLeft className="size-6" aria-hidden /></button>
        <h1 className="absolute inset-x-12 text-center text-[17px] font-bold tracking-[-0.425px]">My Library</h1>
      </header>

      <label className="mt-3 flex items-center gap-2 rounded-full bg-card px-4 py-3 shadow-card">
        <Search className="size-4 text-ink-2" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search library" placeholder="Search recipes, ideas, tutorials…" className="w-full bg-transparent text-[13px] outline-none placeholder:text-ink-3" />
      </label>

      <ul className="mt-4 grid grid-cols-2 gap-3">
        {CATEGORIES.map((c) => {
          const Icon = c.icon; const on = category === c.name;
          return (
            <li key={c.name}>
              <button aria-pressed={on} onClick={() => setCategory(on ? null : c.name)} className={cn("flex h-[124px] w-full flex-col justify-between rounded-lg bg-card p-3.5 text-left shadow-card ring-2 transition", on ? "ring-brand" : "ring-transparent")}>
                <span className={cn("inline-flex size-10 items-center justify-center rounded-md", { mint: "bg-mint/50 text-on-mint", periwinkle: "bg-periwinkle text-ink-2", teal: "bg-teal/50 text-on-teal", peach: "bg-peach/60 text-peach-strong" }[c.tone as "mint" | "periwinkle" | "teal" | "peach"])}><Icon className="size-5" aria-hidden /></span>
                <span><span className="block text-[15px] font-bold">{c.name}</span><span className="block text-[11px] text-ink-2">{c.hint}</span></span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex items-baseline justify-between"><h2 className="text-[15px] font-bold">Folder</h2>{canManage && <button onClick={() => setFolderSheet("new")} className="inline-flex items-center gap-1 text-xs font-bold text-brand"><FolderPlus className="size-4" aria-hidden />Folder baru</button>}</div>
      <div role="group" aria-label="Folder" className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <button aria-pressed={folderId === null} onClick={() => setFolderId(null)} className={cn("h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold", folderId === null ? "bg-brand text-white" : "bg-card text-ink-2 shadow-card")}>Semua</button>
        {folders.map((f) => (
          <button key={f.id} aria-pressed={folderId === f.id} onClick={() => setFolderId(folderId === f.id ? null : f.id)} className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold", folderId === f.id ? "bg-brand text-white" : "bg-card text-ink-2 shadow-card")}>
            <FolderIcon className="size-4" aria-hidden />{f.name}<span className="text-[11px] opacity-70">{items.filter((i) => i.folderId === f.id).length}</span>
          </button>
        ))}
        {folders.length === 0 && <p className="self-center text-xs text-ink-3">Belum ada folder.</p>}
      </div>

      <div className="mt-5 flex items-baseline justify-between">
        <h2 className="text-lg font-bold tracking-[-0.45px]">{folderId ? folders.find((f) => f.id === folderId)?.name : category ?? "Recently Saved"}</h2>
        {!category && !folderId && !needle && filtered.length > 3 && <button onClick={() => setAll((v) => !v)} className="text-xs font-bold text-brand">{all ? "Show less" : "See all"}</button>}
        {(category || folderId) && <button onClick={() => { setCategory(null); setFolderId(null); }} className="text-xs font-bold text-brand">Clear</button>}
      </div>

      {items.length === 0 ? (
        <div className="mt-3 flex flex-col items-center gap-2 rounded-lg bg-card p-8 text-center shadow-card">
          <BookOpen className="size-8 text-ink-3" aria-hidden />
          <h3 className="text-[15px] font-bold">Belum ada ide tersimpan</h3>
          <p className="text-sm text-ink-2">{canManage ? "Simpan link resep, tutorial, atau tips dari TikTok, Instagram, YouTube, atau website." : "Minta owner atau dewasa untuk menyimpan ide pertama."}</p>
        </div>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {list.map((i) => {
            const cat = categoryOf(i.category);
            return (
              <li key={i.id} className="flex items-center gap-3 rounded-lg bg-card p-3 shadow-card">
                <Link href={`/articles/${i.id}`} className="flex min-w-0 flex-1 items-center gap-3" aria-label={`Open ${i.title}`}>
                  <Thumb platform={i.platform} category={i.category} className="size-20 shrink-0 rounded-md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] leading-5 font-bold">{i.title}</span>
                    <span className="block truncate text-xs text-ink-2">{[i.platform, cat?.name ?? i.category].filter(Boolean).join(" · ")}</span>
                    <span className="mt-2 block text-[11px] font-semibold text-ink-3">{savedLabel(i.createdAt, today)}</span>
                  </span>
                </Link>
                {canManage && (
                  <span className="flex shrink-0 flex-col items-end gap-2 self-stretch justify-between">
                    <button aria-label={`Pindahkan ${i.title} ke folder`} onClick={() => setFolderSheet(i)} className="inline-flex size-8 items-center justify-center rounded-full bg-sunken"><FolderInput className="size-4" aria-hidden /></button>
                    <Link href={`/activity-plan/new?content=${i.id}`} className="rounded-full bg-mint/60 px-2.5 py-1 text-[11px] font-bold text-on-mint">+ Activity</Link>
                  </span>
                )}
              </li>
            );
          })}
          {list.length === 0 && <li className="rounded-lg bg-card p-5 text-center text-sm text-ink-2 shadow-card">Tidak ada yang cocok.</li>}
        </ul>
      )}

      {canManage && (
        <div className="fixed inset-x-0 bottom-24 z-10 mx-auto w-full max-w-[430px] px-4">
          <Button size="lg" full onClick={() => setSaving(true)}><Plus className="size-5" aria-hidden />Save New Inspiration</Button>
        </div>
      )}
      {saving && <SaveSheet householdId={householdId} userId={userId} folderId={folderId} existing={items} onClose={() => setSaving(false)} onSaved={(i) => { setItems((p) => [i, ...p]); setSaving(false); }} />}
      {folderSheet && <FolderSheet householdId={householdId} userId={userId} folders={folders} item={folderSheet === "new" ? undefined : { id: folderSheet.id, folderId: folderSheet.folderId }} onClose={() => setFolderSheet(null)}
        onCreated={(f) => setFolders((p) => [...p, f])} onMoved={(fid) => { const id = (folderSheet as LibraryItem).id; setItems((p) => p.map((x) => (x.id === id ? { ...x, folderId: fid } : x))); }} />}
    </main>
  );
}
