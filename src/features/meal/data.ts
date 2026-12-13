import "server-only";
import type { getActivityContext } from "@/features/activity/data";
import { evaluate } from "./match";
import type { InvItem, Meal, MealType, RecipeOption } from "./types";
import { norm } from "./match";

type Ctx = Awaited<ReturnType<typeof getActivityContext>>;

export async function getMealPlan(ctx: Ctx, from: string, to: string): Promise<{ meals: Meal[]; recipes: RecipeOption[]; hasInventory: boolean }> {
  const [{ data: inv }, { data: rows }, { data: remembered }, { data: recipeRows }] = await Promise.all([
    ctx.supabase.from("inventory_items").select("id, name, quantity, unit").eq("household_id", ctx.householdId),
    ctx.supabase.from("meals").select("id, date, meal_type, title, servings, status, content_id, meal_ingredients(id, name, quantity, unit, inventory_item_id)").eq("household_id", ctx.householdId).gte("date", from).lte("date", to).order("date"),
    ctx.supabase.from("meal_ingredients").select("name, inventory_item_id, meals!inner(household_id)").eq("meals.household_id", ctx.householdId).not("inventory_item_id", "is", null),
    ctx.supabase.from("contents").select("id, title, servings, content_ingredients(text, name, quantity, unit, position)").eq("household_id", ctx.householdId).eq("category", "Recipes").order("created_at", { ascending: false }),
  ]);
  const inventory: InvItem[] = (inv ?? []).map((i) => ({ id: i.id as string, name: i.name as string, quantity: Number(i.quantity), unit: i.unit as string | null }));
  const memory = new Map<string, string>();
  (remembered ?? []).forEach((r) => memory.set(norm(r.name as string), r.inventory_item_id as string));

  type Row = { id: string; date: string; meal_type: MealType; title: string; servings: number; status: string; content_id: string | null; meal_ingredients: { id: string; name: string; quantity: number | null; unit: string | null; inventory_item_id: string | null }[] };
  const order: MealType[] = ["breakfast", "lunch", "dinner", "snack"];
  const meals = ((rows ?? []) as unknown as Row[])
    .sort((a, b) => a.date.localeCompare(b.date) || order.indexOf(a.meal_type) - order.indexOf(b.meal_type))
    .map((m): Meal => ({
      id: m.id, date: m.date, type: m.meal_type, title: m.title, servings: m.servings, cooked: m.status === "cooked", contentId: m.content_id,
      ingredients: m.meal_ingredients.map((i) => evaluate({ id: i.id, name: i.name, quantity: i.quantity === null ? null : Number(i.quantity), unit: i.unit, inventoryItemId: i.inventory_item_id }, inventory, memory)),
    }));
  const recipes: RecipeOption[] = ((recipeRows ?? []) as unknown as { id: string; title: string; servings: number | null; content_ingredients: { text: string; name: string; quantity: number | null; unit: string | null; position: number }[] }[])
    .map((r) => ({ id: r.id, title: r.title, servings: r.servings, ingredients: [...r.content_ingredients].sort((a, b) => a.position - b.position).map((i) => ({ text: i.text, name: i.name, quantity: i.quantity === null ? null : Number(i.quantity), unit: i.unit })) }));
  return { meals, recipes, hasInventory: inventory.length > 0 };
}
