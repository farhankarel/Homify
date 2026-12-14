import Link from "next/link";
import { Package } from "lucide-react";
import { Badge } from "@/components/shared/badge";
import { EmptyCard } from "./empty-card";
import type { InventorySnapshot } from "../types";

export function InventorySummary({ inventory }: { inventory: InventorySnapshot }) {
  return (
    <section className="flex flex-col gap-3">
      {inventory === null ? (
        <EmptyCard icon={<Package className="size-8" />} title="Inventaris masih kosong" body="Tambahkan stok rumah agar kami bisa mengingatkan saat barang menipis." cta="Tambah Inventaris" href="/inventory" />
      ) : (
        <div className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-lg leading-6 font-semibold">Inventaris Rumah</h2>
            <Link href="/inventory" className="text-xs font-semibold text-ink-3 hover:underline">Lihat Inventaris</Link>
          </div>
          {inventory.alerts.length === 0 ? (
            <p className="rounded-md bg-canvas-alt px-3 py-3 text-xs font-semibold text-ink-2">{inventory.items} item tercatat. Semua stok aman.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {inventory.alerts.map((a) => (
                <li key={a.name} className="flex items-center gap-2 rounded-md bg-canvas-alt px-3 py-2">
                  <span className="text-xs font-semibold">{a.name}</span>
                  <Badge tone={a.status === "low" ? "peach" : "danger"}>{a.status === "low" ? "Menipis" : "Habis"}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
