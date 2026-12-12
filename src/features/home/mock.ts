// MOCK DATA — not connected to a backend. Mirrors Figma frame 3:2756. Replace via queries.ts in Phase 2+.
import type { HomeData, HomeScenario } from "./types";

const base: HomeData = {
  household: { greetingName: "Nindi", location: "Parung Panjang & Serpong" },
  target: { stars: 100, goal: 150, done: 4, total: 8, members: [{ name: "Ibu", stars: 35 }, { name: "Ayah", stars: 28 }, { name: "Sena", stars: 18 }] },
  activities: [
    { id: "a1", time: "07:00", title: "Cuci piring", assignees: ["N"], xp: 30, repeat: "Mon–Fri", done: true },
    { id: "a2", time: "08:00", title: "Restock cooking oil & rice", assignees: ["N"], xp: 30, done: true },
    { id: "a3", time: "09:00", title: "Prepare breakfast: Sayur Lodeh & Empal", assignees: ["N", "K"], xp: 30, done: false },
    { id: "a4", time: "09:00", title: "Prepare lunch: Sayur Lodeh & Empal", assignees: ["N", "K"], xp: 30, done: false },
  ],
  activitiesUnassigned: false,
  rooms: [
    { id: "r1", name: "Dapur", done: 4, total: 6, tone: "mint" }, { id: "r2", name: "Ruang Tamu", done: 2, total: 3, tone: "periwinkle" },
    { id: "r3", name: "Kamar Tidur", done: 2, total: 3, tone: "mint" }, { id: "r4", name: "Kamar Mandi", done: 2, total: 3, tone: "teal" },
    { id: "r5", name: "Laundry", done: 1, total: 2, tone: "periwinkle" }, { id: "r6", name: "Taman", done: 2, total: 3, tone: "mint" },
  ],
  meals: [
    { id: "m1", time: "06:30", type: "Breakfast", title: "Nasi Uduk Betawi" },
    { id: "m2", time: "12:00", type: "Lunch", title: "Sayur Lodeh & Empal" },
    { id: "m3", time: "18:30", type: "Dinner", title: "Soto Ayam" },
  ],
  inventory: { items: 24, low: 3, out: 2, alerts: [{ name: "Sabun Cuci Piring", status: "low" }, { name: "Deterjen", status: "out" }, { name: "Minyak Goreng", status: "out" }] },
  grocery: { count: 8, total: "Rp 142.500" },
  articles: [
    { id: "p1", tag: "Recipes", tagTone: "peach", minutes: 4, title: "5 Quick Weekday Breakfasts Kids Love" },
    { id: "p2", tag: "Child Education", tagTone: "periwinkle", minutes: 5, title: "Making Chores Fun with Rewards" },
  ],
};

export function getHomeData(scenario: HomeScenario = "default"): HomeData {
  switch (scenario) {
    case "empty": return { ...base, activities: [], rooms: base.rooms.map((r) => ({ ...r, done: 0, total: 0 })), target: { ...base.target, stars: 0, done: 0, total: 0, members: base.target.members.map((m) => ({ ...m, stars: 0 })) } };
    case "unassigned": return { ...base, activitiesUnassigned: true, activities: base.activities.map((a) => ({ ...a, assignees: [], done: false })) };
    case "no-inventory": return { ...base, inventory: null };
    case "no-meals": return { ...base, meals: [] };
    default: return base;
  }
}
