export type Item = { id: string; name: string; quantity: number; unit: string | null; minimum: number; location: string | null; roomId: string | null };
export type Stock = "in_stock" | "low" | "out";
export const stockOf = (i: Pick<Item, "quantity" | "minimum">): Stock => (i.quantity <= 0 ? "out" : i.quantity <= i.minimum ? "low" : "in_stock");
