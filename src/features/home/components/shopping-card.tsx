import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Figma "Shopping Reminder Card": open grocery items and a shortcut to the list (no prices exist in the data model, so none are shown). */
export function ShoppingCard({ count }: { count: number }) {
  return (
    <section aria-label="Belanja" className="flex items-center gap-3 rounded-lg bg-card p-4 shadow-card">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-mint/50 text-brand"><ShoppingCart className="size-5" aria-hidden /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-5 font-bold">{count} {count === 1 ? "item" : "items"} on cart</p>
        <p className="text-[11px] text-ink-2">{count === 0 ? "Belum ada yang perlu dibeli" : "Belum dibeli di daftar belanja"}</p>
      </div>
      <Button href="/grocery" size="sm">Go Shopping</Button>
    </section>
  );
}
