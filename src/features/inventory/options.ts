export const LOCATIONS = ["Pantry", "Fridge", "Freezer", "Shelf", "Cabinet", "Sink", "Bathroom", "Laundry area", "Other"];
export const UNITS = ["pcs", "kg", "g", "L", "ml", "pack", "bottle", "box", "pouch", "can"];
/** Quick-pick names by room category (Figma "Suggestions"). */
export const SUGGESTIONS: Record<string, string[]> = {
  Kitchen: ["Minyak Goreng", "Sabun Cuci Piring", "Beras", "Garam", "Gula"],
  "Laundry Room": ["Pemutih", "Pelembut", "Sikat", "Pewangi Pakaian", "Deterjen Cair"],
  Bathroom: ["Sabun Mandi Cair", "Sampo", "Pasta Gigi", "Tisu Toilet"],
};
export const DEFAULT_SUGGESTIONS = ["Minyak Goreng", "Sabun Cuci Piring", "Deterjen Cair", "Tisu Wajah", "Beras"];
