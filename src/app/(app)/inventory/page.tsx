import { Suspense } from "react";
import { getActivityContext } from "@/features/activity/data";
import { InventoryView } from "@/features/inventory/components/inventory-view";
import type { Item } from "@/features/inventory/types";

export default function Page({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  return (
    <Suspense fallback={<main aria-busy className="flex flex-col gap-4 px-4 pt-20">{[24, 24, 16, 16].map((h, i) => <div key={i} className="animate-pulse rounded-lg bg-sunken" style={{ height: h * 4 }} />)}</main>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const { add } = await searchParams;
  const ctx = await getActivityContext();
  const [{ data }, { count }] = await Promise.all([
    ctx.supabase.from("inventory_items").select("id, name, quantity, unit, minimum_stock, location, room_id").eq("household_id", ctx.householdId).order("name"),
    ctx.supabase.from("grocery_items").select("id", { count: "exact", head: true }).eq("household_id", ctx.householdId).eq("is_purchased", false),
  ]);
  const items: Item[] = (data ?? []).map((r) => ({ id: r.id, name: r.name, quantity: Number(r.quantity), unit: r.unit, minimum: Number(r.minimum_stock), location: r.location, roomId: r.room_id }));
  return <InventoryView householdId={ctx.householdId} userId={ctx.userId} rooms={ctx.rooms} initial={items} canManage={ctx.canManage} openNew={add === "1"} groceryCount={count ?? 0} />;
}
