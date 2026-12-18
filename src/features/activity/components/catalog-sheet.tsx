"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Check, PenLine, Search, Star } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { roomIcon } from "@/lib/room-icons";
import { cn } from "@/lib/utils/cn";
import { jakartaDay } from "@/features/home/day";
import { CATALOG as PRODUCTS } from "@/features/inventory/catalog";
import { PACKAGES, type ActivityPackage } from "../catalog";
import type { ExploreArticle } from "../explore";
import { repeatLabel } from "../recurrence";
import type { Room } from "../types";

const roomFor = (rooms: Room[], area: string) => rooms.find((r) => (r.category ?? r.name) === area) ?? null;

/**
 * Activity catalog (same idea as the Inventory catalog): pick ready-made activities with their schedule. Adding one links the
 * Inventory items it needs (missing ones are created with stock 0, so they show up as "needs restocking") and connects the
 * Explore articles of its topic. `added` holds "<catalog_key>:<room_id>" of what the household already has.
 */
export function ActivityCatalogSheet({ householdId, rooms, added, explore, existing, onDone, onClose }: { onDone: () => void; existing: { id: string; title: string; roomId: string | null }[]; householdId: string; rooms: Room[]; added: string[]; explore: ExploreArticle[]; onClose: () => void }) {
  const usable = useMemo(() => PACKAGES.filter((p) => roomFor(rooms, p.area)), [rooms]);
  const areas = useMemo(() => [...new Set(usable.map((p) => p.area))], [usable]);
  const [q, setQ] = useState("");
  const [area, setArea] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const have = (p: ActivityPackage) => added.includes(`${p.key}:${roomFor(rooms, p.area)!.id}`);
  const needle = q.trim().toLowerCase();
  const articlesOf = (p: ActivityPackage) => explore.filter((a) => a.topics.includes(p.topic));
  const list = usable.filter((p) => (!area || p.area === area) && (!needle || [p.title, ...p.inventory, ...articlesOf(p).map((a) => a.title)].some((s) => s.toLowerCase().includes(needle))));
  const made = needle ? existing.filter((a) => a.title.toLowerCase().includes(needle)) : []; // activities already created (catalog or manual)
  const toggle = (p: ActivityPackage) => setPicked((s) => { const n = new Set(s); if (n.has(p.key)) n.delete(p.key); else n.add(p.key); return n; });
  const n = usable.filter((p) => picked.has(p.key) && !have(p)).length;

  async function add() {
    const chosen = usable.filter((p) => picked.has(p.key) && !have(p));
    if (!chosen.length || busy) return;
    setBusy(true); setError(null);
    const supabase = createClient();
    try {
      // 1) Inventory: reuse what the household has (by name), create the rest with stock 0.
      const need = [...new Map(chosen.flatMap((p) => p.inventory.map((name) => [name.toLowerCase(), { name, area: p.area }] as const))).values()];
      const { data: existing, error: e1 } = await supabase.from("inventory_items").select("id, name").eq("household_id", householdId);
      if (e1) throw e1;
      const idOf = new Map((existing ?? []).map((i) => [(i.name as string).toLowerCase(), i.id as string]));
      const missing = need.filter((x) => !idOf.has(x.name.toLowerCase()));
      if (missing.length) {
        const rows = missing.map((x) => {
          const c = PRODUCTS.find((q) => q.name.toLowerCase() === x.name.toLowerCase());
          return { household_id: householdId, name: x.name, room_id: roomFor(rooms, c?.area ?? x.area)?.id ?? null, location: c?.location ?? "Cabinet", unit: c?.unit ?? "pcs", quantity: 0, minimum_stock: 1, category: c?.category ?? "Pembersih Rumah", updated_at: new Date().toISOString() };
        });
        const { data: made, error: e2 } = await supabase.from("inventory_items").insert(rows).select("id, name");
        if (e2) throw e2;
        for (const i of made ?? []) idOf.set((i.name as string).toLowerCase(), i.id as string);
      }
      // 2) Activities, starting today at the package's time (Jakarta).
      const day = jakartaDay(new Date());
      const { data: acts, error: e3 } = await supabase.from("activities").insert(chosen.map((p) => ({
        household_id: householdId, room_id: roomFor(rooms, p.area)!.id, title: p.title, catalog_key: p.key, start_at: `${day}T${p.time}:00+07:00`,
        recurrence_rule: p.rule, has_time: true, reward_stars: p.stars,
      }))).select("id, catalog_key");
      if (e3 || !acts) throw e3;
      // 3) Link inventory.
      const links = acts.flatMap((a) => (chosen.find((p) => p.key === a.catalog_key)?.inventory ?? []).flatMap((name) => idOf.get(name.toLowerCase()) ?? []).map((inventory_item_id) => ({ activity_id: a.id as string, inventory_item_id, household_id: householdId })));
      if (links.length) { const { error: e4 } = await supabase.from("activity_inventory_items").insert(links); if (e4) throw e4; }
      onDone(); // remount the Activity page so the new routines and their occurrences show up
    } catch {
      setError("Gagal menambahkan aktivitas. Coba lagi.");
      setBusy(false);
    }
  }

  return (
    <BottomSheet title="Pilih Aktivitas" onClose={onClose}>
      <SheetBody>
        <p className="text-xs text-ink-2">Aktivitas sudah berisi jadwal, inventaris yang dibutuhkan, dan artikel terkait. Inventaris yang belum ada ditambahkan dengan stok 0.</p>
        <label className="mt-3 flex items-center gap-2 rounded-full bg-canvas-alt px-4 py-3 ring-1 ring-outline/30">
          <Search className="size-4 text-ink-2" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari aktivitas" placeholder="Cari aktivitas, inventaris, atau artikel…" className="w-full bg-transparent text-[13px] outline-none placeholder:text-ink-3" />
        </label>
        <div role="tablist" aria-label="Ruangan" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {[null, ...areas].map((a) => (
            <button key={a ?? "all"} role="tab" aria-selected={area === a} onClick={() => setArea(a)} className={cn("h-8 shrink-0 rounded-full px-3.5 text-xs font-bold", area === a ? "bg-brand text-white" : "bg-sunken text-ink-2")}>{a ? roomFor(rooms, a)!.name : "Semua"}</button>
          ))}
        </div>
        {made.length > 0 && (
          <section aria-label="Sudah dibuat" className="mt-3">
            <h3 className="text-xs font-bold text-ink-2">Sudah dibuat ({made.length})</h3>
            <ul className="mt-1.5 flex flex-col gap-1.5">
              {made.slice(0, 8).map((a) => (
                <li key={a.id}><Link href={`/activity-plan/${a.id}`} className="flex items-center gap-3 rounded-lg border border-outline/30 bg-canvas-alt px-3 py-2.5"><span className="min-w-0 flex-1 truncate text-sm font-semibold">{a.title}</span><span className="text-[11px] text-ink-2">{rooms.find((r) => r.id === a.roomId)?.name ?? ""}</span></Link></li>
              ))}
            </ul>
          </section>
        )}
        {made.length > 0 && list.length > 0 && <h3 className="mt-3 text-xs font-bold text-ink-2">Dari katalog</h3>}
        <ul className="mt-3 flex flex-col gap-2">
          {list.map((p) => {
            const exists = have(p); const on = picked.has(p.key); const arts = articlesOf(p); const Icon = roomIcon(p.area);
            return (
              <li key={p.key}>
                <button disabled={exists} onClick={() => toggle(p)} aria-pressed={on || exists} className={cn("flex w-full items-start gap-3 rounded-lg border px-3 py-3 text-left", on ? "border-brand bg-mint/30" : "border-outline/30 bg-canvas-alt", exists && "opacity-50")}>
                  <span className={cn("mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-xs", on || exists ? "bg-brand-accent text-white" : "bg-tint ring-1 ring-outline/40")}>{(on || exists) && <Check className="size-4" strokeWidth={3} aria-hidden />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2"><span className="truncate text-sm font-semibold">{p.title}</span>{exists && <span className="text-[11px] font-semibold text-ink-2">Sudah ada</span>}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                      <span className="rounded-full bg-canvas px-2 py-0.5">{p.time}</span>
                      <span className="rounded-full bg-canvas px-2 py-0.5 text-pill-green">{repeatLabel(p.rule)}</span>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-pill-peach px-2 py-0.5 text-pill-orange">+{p.stars}<Star className="size-2.5 fill-current" aria-hidden /></span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2 py-0.5 text-ink-2"><Icon className="size-3" aria-hidden />{roomFor(rooms, p.area)!.name}</span>
                    </span>
                    {p.inventory.length > 0 && <span className="mt-1.5 block text-[11px] text-ink-2">Inventaris: {p.inventory.join(", ")}</span>}
                    {arts.length > 0 && <span className="mt-1 flex items-start gap-1 text-[11px] text-ink-2"><BookOpen className="mt-px size-3 shrink-0" aria-hidden />{arts.map((a) => a.title).join("; ")}</span>}
                  </span>
                </button>
              </li>
            );
          })}
          {list.length === 0 && <li className="py-6 text-center text-sm text-ink-2">{needle ? "Tidak ada yang cocok di katalog." : "Belum ada aktivitas siap pakai untuk ruangan ini."} Buat sendiri di bawah.</li>}
        </ul>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter>
        <div className="flex flex-col gap-2">
          <Button size="lg" full disabled={n === 0 || busy} onClick={add}>{busy ? "Menambahkan…" : n ? `Tambah ${n} aktivitas` : "Pilih aktivitas"}</Button>
          <Link href="/activity-plan/new" className="inline-flex h-9 items-center justify-center gap-1.5 text-xs font-bold text-brand"><PenLine className="size-4" aria-hidden />Tidak ada di daftar? Buat sendiri</Link>
        </div>
      </SheetFooter>
    </BottomSheet>
  );
}
