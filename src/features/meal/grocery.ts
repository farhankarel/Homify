import { createClient } from "@/lib/supabase/client";
import { norm } from "./match";
import type { MealIngredient } from "./types";

/**
 * Adds missing / insufficient ingredients to the Grocery List without duplicates (open entries are matched by name or inventory item,
 * and the database partial unique indexes are the final guard). "confirm" items are never added: they might already be in stock.
 */
export async function addToGrocery(householdId: string, ingredients: MealIngredient[]): Promise<{ added: number; existing: number }> {
  const need = new Map<string, { name: string; quantity: number; unit: string | null; inventoryItemId: string | null }>();
  for (const i of ingredients) {
    if (i.status !== "missing" && i.status !== "insufficient") continue;
    const key = norm(i.name);
    const q = i.shortBy ?? i.quantity ?? 1;
    const cur = need.get(key);
    if (cur) cur.quantity += q; else need.set(key, { name: i.name, quantity: q, unit: i.unit, inventoryItemId: i.matchedId });
  }
  if (need.size === 0) return { added: 0, existing: 0 };
  const supabase = createClient();
  const { data: open } = await supabase.from("grocery_items").select("name, inventory_item_id").eq("household_id", householdId).eq("is_purchased", false);
  const names = new Set((open ?? []).map((o) => norm(o.name as string)));
  const invIds = new Set((open ?? []).map((o) => o.inventory_item_id as string | null).filter(Boolean));
  let added = 0, existing = 0;
  await Promise.all([...need.entries()].map(async ([key, n]) => {
    if (names.has(key) || (n.inventoryItemId && invIds.has(n.inventoryItemId))) { existing++; return; }
    const { error } = await supabase.from("grocery_items").insert({ household_id: householdId, name: n.name.slice(0, 120), quantity: Math.round(n.quantity * 100) / 100 || 1, unit: n.unit, source: "meal", inventory_item_id: n.inventoryItemId });
    if (!error) added++; else if (error.code === "23505") existing++;
  }));
  return { added, existing };
}
