export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "Breakfast" }, { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" }, { value: "snack", label: "Snack" },
];
export type InvItem = { id: string; name: string; quantity: number; unit: string | null };
/** available / insufficient / missing, plus "confirm" for a candidate match the user has not confirmed (never assumed). */
export type IngStatus = "available" | "insufficient" | "missing" | "confirm";
export type MealIngredient = {
  id: string; name: string; quantity: number | null; unit: string | null; inventoryItemId: string | null;
  status: IngStatus; matchedId: string | null; candidate: InvItem | null; shortBy: number | null; unitMismatch: boolean;
};
export type Meal = {
  id: string; date: string; type: MealType; title: string; servings: number; cooked: boolean; contentId: string | null;
  ingredients: MealIngredient[];
};
export type RecipeOption = { id: string; title: string; servings: number | null; ingredients: { text: string; name: string; quantity: number | null; unit: string | null }[] };
