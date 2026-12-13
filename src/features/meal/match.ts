import type { IngStatus, InvItem, MealIngredient } from "./types";

export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
const words = (s: string) => new Set(norm(s).split(" ").filter(Boolean));
const sameUnit = (a: string | null, b: string | null) => !a || !b || a.toLowerCase() === b.toLowerCase();

type Raw = { id: string; name: string; quantity: number | null; unit: string | null; inventoryItemId: string | null };

/**
 * Ingredient ↔ Inventory matching. A mapping the user confirmed before (same ingredient name) or an exact name match is used;
 * a partial name overlap is only a *candidate* ("confirm") and never counts as available.
 * Checking never changes stock.
 */
export function evaluate(ing: Raw, inventory: InvItem[], remembered: Map<string, string>): MealIngredient {
  const byId = new Map(inventory.map((i) => [i.id, i]));
  const key = norm(ing.name);
  const item = (ing.inventoryItemId && byId.get(ing.inventoryItemId)) || (remembered.get(key) && byId.get(remembered.get(key)!)) || inventory.find((i) => norm(i.name) === key) || null;
  let candidate: InvItem | null = null;
  if (!item) {
    const w = words(ing.name);
    candidate = inventory.find((i) => { const iw = words(i.name); return iw.size > 0 && ([...iw].every((x) => w.has(x)) || [...w].every((x) => iw.has(x))); }) ?? null;
  }
  const base = { ...ing, matchedId: item?.id ?? null, candidate, shortBy: null as number | null, unitMismatch: false };
  const done = (status: IngStatus, extra: Partial<MealIngredient> = {}): MealIngredient => ({ ...base, status, ...extra });
  if (!item) return candidate ? done("confirm") : done("missing", { shortBy: ing.quantity });
  if (ing.quantity === null) return item.quantity > 0 ? done("available") : done("missing");
  if (!sameUnit(ing.unit, item.unit)) return done("confirm", { unitMismatch: true, candidate: item });
  if (item.quantity >= ing.quantity) return done("available");
  return item.quantity > 0 ? done("insufficient", { shortBy: Math.round((ing.quantity - item.quantity) * 100) / 100 }) : done("missing", { shortBy: ing.quantity });
}

export const fmtQty = (q: number | null, unit: string | null) => (q === null ? "" : `${Math.round(q * 100) / 100}${unit ? ` ${unit}` : ""}`);
