export type Activity = { id: string; time: string; title: string; assignees: string[]; xp: number; repeat?: string; done: boolean };
export type Room = { id: string; name: string; category?: string | null; done: number; total: number; tone: "mint" | "periwinkle" | "peach" | "teal" | "lavender" };
export type Meal = { id: string; time: string; type: "Breakfast" | "Lunch" | "Dinner"; title: string };
export type StockLine = { name: string; status: "low" | "out" };
export type Article = { id: string; tag: string; tagTone: "peach" | "periwinkle" | "brand"; minutes: number; title: string };
export type HomeData = {
  household: { greetingName: string; location: string };
  target: { stars: number; goal: number; done: number; total: number; members: { name: string; stars: number }[] };
  activities: Activity[];
  activitiesUnassigned: boolean;
  rooms: Room[];
  meals: Meal[];
  inventory: { items: number; low: number; out: number; alerts: StockLine[] } | null;
  grocery: { count: number; total: string };
  articles: Article[];
};
export type HomeScenario = "default" | "empty" | "unassigned" | "no-inventory" | "no-meals";
