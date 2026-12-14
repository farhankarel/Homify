import { Suspense } from "react";
import { getActivityContext } from "@/features/activity/data";
import { GroceryView } from "@/features/grocery/components/grocery-view";
import type { GroceryItem, GrocerySource } from "@/features/grocery/types";

export default function Page() {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-20">{[20, 16, 16, 16].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const ctx = await getActivityContext();
  const { data } = await ctx.supabase.from("grocery_items").select("id, name, quantity, unit, category, source, is_purchased, inventory_item_id")
    .eq("household_id", ctx.householdId).order("created_at", { ascending: false });
  const items: GroceryItem[] = (data ?? []).map((r) => ({ id: r.id, name: r.name, quantity: Number(r.quantity), unit: r.unit, category: r.category, source: r.source as GrocerySource, purchased: r.is_purchased, inventoryItemId: r.inventory_item_id }));
  return <GroceryView householdId={ctx.householdId} initial={items} canManage={ctx.canManage} />;
}
