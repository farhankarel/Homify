import { Archive, Package, ShoppingCart } from "lucide-react";
import { Badge } from "@/components/shared/badge";
import { IconWell } from "@/components/shared/icon-well";
import { Button } from "@/components/ui/button";
import { EmptyCard } from "./empty-card";
import type { HomeData } from "../types";

export function InventorySummary({ inventory, grocery }: { inventory: HomeData["inventory"]; grocery: HomeData["grocery"] }) {
  return (
    <section className="flex flex-col gap-3">
      {inventory === null ? (
        <EmptyCard icon={<Package className="size-8" />} title="Inventaris masih kosong" body="Tambahkan stok rumah agar kami bisa mengingatkan saat barang menipis." cta="Tambah Inventaris" href="/inventory" />
      ) : (
        <div className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-card">
          <div className="flex items-center gap-3">
            <IconWell tone="periwinkle" size={40}><Archive className="size-5" /></IconWell>
            <div>
              <h2 className="text-[15px] leading-5 font-bold">Inventaris Rumah</h2>
              <p className="text-[11px] font-semibold text-ink-2">{inventory.items} Item · {inventory.low} Stok Menipis · {inventory.out} Habis</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2">
            {inventory.alerts.map((a) => (
              <li key={a.name} className={`flex items-center gap-2 rounded-md px-3 py-2 ${a.status === "low" ? "bg-peach/50" : "bg-error-container/60"}`}>
                <span className="text-xs font-semibold">{a.name}</span>
                <Badge tone={a.status === "low" ? "peach" : "danger"}>{a.status === "low" ? "Menipis" : "Habis"}</Badge>
              </li>
            ))}
          </ul>
          <Button href="/inventory" variant="tonal" full>Lihat Inventaris</Button>
        </div>
      )}
      <div className="flex items-center gap-3 rounded-lg bg-card p-4 shadow-xs">
        <IconWell tone="mint" size={40}><ShoppingCart className="size-5" /></IconWell>
        <div className="flex-1">
          <p className="text-lg leading-6 font-semibold">{grocery.count} items on cart</p>
          <p className="text-xs font-semibold text-brand">{grocery.total}</p>
        </div>
        <Button href="/inventory" size="md">Go Shopping</Button>
      </div>
    </section>
  );
}
