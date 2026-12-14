export type GrocerySource = "inventory" | "meal" | "manual";
export type GroceryItem = { id: string; name: string; quantity: number; unit: string | null; category: string | null; source: GrocerySource; purchased: boolean; inventoryItemId: string | null };
export const SOURCE_LABEL: Record<GrocerySource, string> = { inventory: "Stok menipis", meal: "Meal Plan", manual: "Manual" };
export const CATEGORIES = ["Bahan Makanan", "Minuman", "Kebutuhan Rumah", "Perlengkapan Mandi", "Lainnya"];
export const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
