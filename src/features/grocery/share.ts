import type { GroceryItem } from "./types";

export const whatsappUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

const MAX = 1800; // keep the wa.me link comfortably short

/** WhatsApp message with the still-to-buy items (and a Homify link when the origin is known). */
export function groceryShareText(items: GroceryItem[], link?: string) {
  const open = items.filter((i) => !i.purchased);
  const head = ["*Daftar Belanja Homify*", `${open.length} item belum dibeli`, ""];
  const out: string[] = [];
  let used = head.join("\n").length + (link ? link.length + 30 : 0);
  for (const i of open) {
    const line = `⬜ ${i.name} — ${i.quantity}${i.unit ? ` ${i.unit}` : ""}`;
    if (used + line.length + 1 > MAX) { out.push(`…dan ${open.length - out.length} item lainnya`); break; }
    out.push(line); used += line.length + 1;
  }
  return [...head, ...out, "", ...(link ? [`Lihat daftar di Homify: ${link}`] : ["Dibagikan dari Homify"])].join("\n");
}

/** Prefill for "Jadwalkan belanja": a New Activity whose note lists what to buy. */
export function groceryActivityNote(items: GroceryItem[]) {
  const open = items.filter((i) => !i.purchased).map((i) => `${i.name} (${i.quantity}${i.unit ? ` ${i.unit}` : ""})`);
  const text = `Beli: ${open.join(", ")}`;
  return text.length > 400 ? `${text.slice(0, 397)}…` : text;
}
