import { Brush, Heart, Puzzle, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { Tone } from "@/components/shared/badge";

export const CATEGORIES: { name: string; hint: string; icon: LucideIcon; tone: Tone }[] = [
  { name: "Recipes", hint: "Food & cooking", icon: UtensilsCrossed, tone: "mint" },
  { name: "Kids Learning", hint: "Activities & education", icon: Puzzle, tone: "periwinkle" },
  { name: "Home & Cleaning", hint: "Cleaning & organizing", icon: Brush, tone: "teal" },
  { name: "Parenting", hint: "Family knowledge", icon: Heart, tone: "peach" },
];
export const PLATFORMS = ["TikTok", "Instagram", "YouTube", "Website"] as const;
export type Platform = (typeof PLATFORMS)[number];

export function validUrl(v: string) {
  try { const u = new URL(v.trim()); return u.protocol === "https:" || u.protocol === "http:"; } catch { return false; }
}
/** Platform from the link's host (no network request). */
export function detectPlatform(url: string): Platform {
  try {
    const h = new URL(url.trim()).hostname.toLowerCase();
    if (h.includes("tiktok.")) return "TikTok";
    if (h.includes("instagram.")) return "Instagram";
    if (h.includes("youtube.") || h === "youtu.be") return "YouTube";
  } catch { /* not a URL yet */ }
  return "Website";
}
export const categoryOf = (name: string | null) => CATEGORIES.find((c) => c.name === name);

/** Field labels per category (Figma: Recipes "Langkah memasak", Kids Learning "Langkah Belajar"; the other two are our own, see DESIGN_SYSTEM.md). */
export const FIELD_LABELS: Record<string, { ingredients: string; steps: string }> = {
  Recipes: { ingredients: "Bahan bahan", steps: "Langkah memasak" },
  "Kids Learning": { ingredients: "Bahan bahan", steps: "Langkah Belajar" },
  "Home & Cleaning": { ingredients: "Bahan bahan", steps: "Langkah" },
  Parenting: { ingredients: "Yang disiapkan", steps: "Poin penting" },
};
