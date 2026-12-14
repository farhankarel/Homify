import type { Tone } from "@/components/shared/badge";
export type Activity = { id: string; activityId: string; time: string | null; title: string; assignees: string[]; xp: number; repeat?: string; repeatTone?: Tone; done: boolean };
export type Room = { id: string; name: string; category?: string | null; done: number; total: number; tone: "mint" | "periwinkle" | "peach" | "teal" | "lavender" };
export type Meal = { id: string; time?: string; type: "Breakfast" | "Lunch" | "Dinner" | "Snack"; title: string };
export type StockLine = { name: string; status: "low" | "out" };
export type Article = { id: string; tag: string; tagTone: "peach" | "periwinkle" | "brand"; minutes?: number; title: string };
export type InventorySnapshot = { items: number; low: number; out: number; alerts: StockLine[] } | null;
export type WeeklyTargetData = { stars: number; goal: number; done: number; total: number; members: { name: string; stars: number }[] };
