"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { parseIngredient, splitLines } from "@/features/library/parse";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { MEAL_TYPES, type MealType, type RecipeOption } from "../types";

const field = "w-full rounded-md bg-canvas-alt px-4 py-3.5 text-[13px] font-medium outline-none ring-1 ring-outline/30 placeholder:text-ink-3 focus-visible:ring-2 focus-visible:ring-brand";

/**
 * Add a recipe (from the Group Recipe Library) or a manual meal to a day. Saving only records the plan and a scaled ingredient
 * snapshot: it never touches Inventory. `replacing` swaps an existing meal.
 */
export function AddMealSheet({ householdId, day, mode, recipes, recipe: preset, replacing, onClose, onSaved }: {
  householdId: string; day: string; mode: "library" | "manual"; recipes: RecipeOption[]; recipe?: RecipeOption | null;
  replacing?: { id: string; type: MealType } | null; onClose: () => void; onSaved: (date: string) => void;
}) {
  const [recipe, setRecipe] = useState<RecipeOption | null>(preset ?? null);
  const [q, setQ] = useState("");
  const [title, setTitle] = useState("");
  const [lines, setLines] = useState("");
  const [date, setDate] = useState(day);
  const [type, setType] = useState<MealType>(replacing?.type ?? "dinner");
  const [servings, setServings] = useState(preset?.servings ?? 2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const library = mode === "library";
  const valid = library ? !!recipe : title.trim().length > 0;
  const shown = recipes.filter((r) => !q.trim() || r.title.toLowerCase().includes(q.trim().toLowerCase()));

  function pick(r: RecipeOption) { setRecipe(r); if (r.servings) setServings(r.servings); }

  async function save() {
    if (!valid || busy) return;
    setBusy(true); setError(null);
    const supabase = createClient();
    const { data, error: e1 } = await supabase.from("meals").insert({ household_id: householdId, date, meal_type: type, title: (library ? recipe!.title : title.trim()).slice(0, 120), content_id: library ? recipe!.id : null, servings }).select("id").single();
    if (e1) { setError("Couldn't add this meal. Please try again."); setBusy(false); return; }
    // Scale the recipe quantities to the chosen servings (no scaling when the recipe has no base servings).
    const factor = library && recipe!.servings ? servings / recipe!.servings : 1;
    const src = library ? recipe!.ingredients : splitLines(lines).slice(0, 60).map(parseIngredient);
    const rows = src.map((i) => ({ meal_id: data.id, name: i.name.slice(0, 120), quantity: i.quantity === null ? null : Math.round(i.quantity * factor * 100) / 100, unit: i.unit }));
    if (rows.length) {
      const { error: e2 } = await supabase.from("meal_ingredients").insert(rows);
      if (e2) { await supabase.from("meals").delete().eq("id", data.id); setError("Couldn't save the ingredients. Please try again."); setBusy(false); return; }
    }
    if (replacing) await supabase.from("meals").delete().eq("id", replacing.id);
    onSaved(date);
  }

  return (
    <BottomSheet title={replacing ? "Replace Meal" : library ? "Add from Recipe Library" : "Buat Menu Manual"} onClose={onClose}>
      <SheetBody>
        {library ? (
          <>
            {!preset && (
              <>
                <label className="flex items-center gap-2 rounded-full bg-canvas-alt px-4 py-3 ring-1 ring-outline/30"><Search className="size-4 text-ink-2" aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search recipes" placeholder="Search recipes…" className="w-full bg-transparent text-[13px] outline-none placeholder:text-ink-3" /></label>
                {recipes.length === 0 ? (
                  <p className="mt-3 rounded-md bg-canvas-alt p-3 text-[13px] text-ink-2">No recipes yet. Save one in My Library (category Recipes), or use “Buat Menu Manual”.</p>
                ) : (
                  <ul role="radiogroup" aria-label="Recipe" className="mt-3 flex max-h-56 flex-col gap-2 overflow-y-auto">
                    {shown.map((r) => (
                      <li key={r.id}><button role="radio" aria-checked={recipe?.id === r.id} onClick={() => pick(r)} className={cn("flex w-full flex-col rounded-md px-4 py-3 text-left ring-1", recipe?.id === r.id ? "bg-mint/40 ring-brand" : "bg-canvas-alt ring-outline/30")}><span className="text-[13px] font-bold">{r.title}</span><span className="text-[11px] text-ink-2">{r.ingredients.length} ingredients{r.servings ? ` • ${r.servings} porsi` : ""}</span></button></li>
                    ))}
                  </ul>
                )}
              </>
            )}
            {preset && <p className="rounded-md bg-mint/30 px-4 py-3 text-[13px] font-bold">{preset.title}</p>}
          </>
        ) : (
          <>
            <label htmlFor="meal-title" className="text-[13px] font-bold">Nama menu</label>
            <input id="meal-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Nasi Uduk Betawi" className={`${field} mt-2`} />
            <label htmlFor="meal-ing" className="mt-4 block text-[13px] font-bold">Bahan bahan <span className="font-medium text-ink-3">(satu per baris, opsional)</span></label>
            <textarea id="meal-ing" value={lines} maxLength={3000} rows={3} onChange={(e) => setLines(e.target.value)} placeholder="2 butir telur" className={`${field} mt-2 resize-none`} />
          </>
        )}

        <label htmlFor="meal-date" className="mt-4 block text-[13px] font-bold">Date</label>
        <input id="meal-date" type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className={`${field} mt-2`} />

        <p className="mt-4 text-[13px] font-bold">Meal type</p>
        <div role="radiogroup" aria-label="Meal type" className="mt-2 flex flex-wrap gap-2">
          {MEAL_TYPES.map((t) => <button key={t.value} role="radio" aria-checked={type === t.value} onClick={() => setType(t.value)} className={cn("h-10 rounded-full px-4 text-[13px] font-semibold", type === t.value ? "bg-brand text-white" : "bg-sunken text-ink-2")}>{t.label}</button>)}
        </div>

        <div className="mt-4 flex items-center justify-between"><p className="text-[13px] font-bold">Servings</p><Stepper label="servings" min={1} value={servings} onChange={(v) => setServings(Math.min(v, 50))} /></div>
        {library && recipe && !recipe.servings && <p className="mt-2 text-[11px] text-ink-2">This recipe has no base servings, so ingredient amounts are not scaled.</p>}
        <p className="mt-3 text-[11px] text-ink-2">Adding a meal never changes your Inventory. Stock is only used when you mark the meal as cooked.</p>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter><Button size="lg" full disabled={!valid || busy} onClick={save}>{busy ? "Saving…" : replacing ? "Replace Meal" : "Add to Meal Plan"}</Button></SheetFooter>
    </BottomSheet>
  );
}
