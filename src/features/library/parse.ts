/** One line per ingredient / step. Quantity+unit are best effort; the original text is always kept. */
export type ParsedIngredient = { text: string; name: string; quantity: number | null; unit: string | null };

const UNITS = ["kg", "g", "gr", "gram", "mg", "l", "liter", "ml", "sdm", "sdt", "tbsp", "tsp", "cup", "gelas", "siung", "butir", "buah", "lembar", "batang", "ruas", "ikat", "bungkus", "sachet", "pcs", "potong", "ekor", "biji", "oz", "lb"];
const FRACTIONS: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };

export const splitLines = (s: string) => s.split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim()).filter(Boolean);

export function parseIngredient(line: string): ParsedIngredient {
  const text = line.trim().slice(0, 200);
  const m = text.match(/^(\d+\s+\d\/\d|\d+\/\d+|\d+(?:[.,]\d+)?|[½¼¾⅓⅔])\s*([^\d\s]+)?\s*(.*)$/);
  if (!m) return { text, name: text, quantity: null, unit: null };
  const raw = m[1];
  let q: number;
  if (FRACTIONS[raw]) q = FRACTIONS[raw];
  else if (/^\d+\s+\d\/\d$/.test(raw)) { const [w, f] = raw.split(/\s+/); const [a, b] = f.split("/"); q = Number(w) + Number(a) / Number(b); }
  else if (raw.includes("/")) { const [a, b] = raw.split("/"); q = Number(a) / Number(b); }
  else q = Number(raw.replace(",", "."));
  if (!Number.isFinite(q)) return { text, name: text, quantity: null, unit: null };
  const maybeUnit = (m[2] ?? "").toLowerCase();
  if (maybeUnit && UNITS.includes(maybeUnit)) return { text, name: m[3].trim() || text, quantity: q, unit: maybeUnit };
  const rest = `${m[2] ?? ""} ${m[3]}`.trim();
  return { text, name: rest || text, quantity: q, unit: null };
}
