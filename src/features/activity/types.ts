export type Role = "owner" | "adult" | "child" | "helper";
export type Member = { id: string; name: string; isMe: boolean; role: Role; joinedAt: string };
export type Room = { id: string; name: string; category: string | null };
export type ActivityRow = {
  id: string; title: string; note: string | null; roomId: string | null; assignedId: string | null;
  startAt: string; rule: string | null; hasTime: boolean; reward: number;
};
export type InventoryOption = { id: string; name: string; location: string | null; category: string | null; quantity: number; unit: string | null };
export type LibraryOption = { id: string; title: string; platform: string | null; category: string | null; thumbnail: string | null };
export type ActivityLink = { kind: "library"; id: string } | { kind: "url"; url: string };

export function initialOf(name: string) {
  return (name.trim()[0] ?? "?").toUpperCase();
}
