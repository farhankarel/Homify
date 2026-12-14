"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, PenLine, ShoppingCart, UtensilsCrossed } from "lucide-react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { DatePickerSheet } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { addDays } from "@/features/home/day";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { addToGrocery } from "../grocery";
import { fmtQty } from "../match";
import type { IngStatus, Meal, MealIngredient, MealType, RecipeOption } from "../types";
import { AddMealSheet } from "./add-sheet";

const DOW = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const long = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "short" });
const longId = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const monthFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "long", year: "numeric" });
const dt = (d: string) => new Date(`${d}T00:00:00Z`);
const typeColor: Record<MealType, string> = { breakfast: "text-peach-strong", lunch: "text-brand", dinner: "text-on-teal", snack: "text-ink-2" };
const typeLabel: Record<MealType, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" };
const chip: Record<IngStatus, string> = { available: "bg-mint/60 text-on-mint", insufficient: "bg-peach/60 text-peach-strong", missing: "bg-peach/60 text-peach-strong", confirm: "bg-periwinkle text-ink" };
const chipText: Record<IngStatus, string> = { available: "Available", insufficient: "Insufficient", missing: "Missing", confirm: "Needs confirmation" };

const need = (m: Meal) => m.ingredients.filter((i) => i.status === "missing" || i.status === "insufficient");

export function MealView({ householdId, week, selected, today, meals, recipes, hasInventory, canManage }: {
  householdId: string; week: string; selected: string; today: string; meals: Meal[]; recipes: RecipeOption[]; hasInventory: boolean; canManage: boolean;
}) {
  const router = useRouter();
  const [add, setAdd] = useState<"library" | "manual" | null>(null);
  const [replacing, setReplacing] = useState<Meal | null>(null);
  const [cooking, setCooking] = useState<Meal | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);

  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const end = days[6];
  const range = `${dt(week).getUTCDate()}–${dt(end).getUTCDate()} ${monthFmt.format(dt(end))}`;
  const go = (d: string) => router.push(`/meal-plan?d=${d}`);
  const dayMeals = meals.filter((m) => m.date === selected);
  const planned = meals.filter((m) => !m.cooked);
  const weekNeed = planned.flatMap(need);
  const missingNames = new Set(weekNeed.map((i) => i.name.toLowerCase()));
  const plannedDays = new Set(planned.map((m) => m.date)).size;

  async function sync(list: MealIngredient[]) {
    setBusy(true); setNote(null);
    const r = await addToGrocery(householdId, list);
    setBusy(false);
    setNote(r.added + r.existing === 0 ? "Nothing to add." : `${r.added} added to Grocery List${r.existing ? `, ${r.existing} already there` : ""}.`);
  }
  async function remove(m: Meal) {
    await createClient().from("meals").delete().eq("id", m.id);
    router.refresh();
  }
  const saved = (date: string) => { setAdd(null); setReplacing(null); if (date !== selected) go(date); else router.refresh(); };

  return (
    <main className="px-4 pt-3 pb-28">
      <header className="relative flex h-10 items-center">
        <button aria-label="Back" onClick={() => router.push("/home")} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-sunken"><ArrowLeft className="size-6" aria-hidden /></button>
        <h1 className="absolute inset-x-12 text-center text-[17px] font-bold tracking-[-0.425px]">Meal Plan</h1>
      </header>

      <div className="mt-4 flex items-center justify-between rounded-lg bg-card px-3 py-3 shadow-card">
        <button aria-label="Previous week" onClick={() => go(addDays(selected, -7))} className="inline-flex size-8 items-center justify-center rounded-full"><ChevronLeft className="size-5" aria-hidden /></button>
        <button aria-label={`${range}. Pilih tanggal`} onClick={() => setPicking(true)} className="flex items-center gap-1 rounded-full px-2 py-1 text-[15px] font-bold">{range}<ChevronDown className="size-4 text-ink-2" aria-hidden /></button>
        <button aria-label="Next week" onClick={() => go(addDays(selected, 7))} className="inline-flex size-8 items-center justify-center rounded-full"><ChevronRight className="size-5" aria-hidden /></button>
      </div>

      <ul className="mt-4 flex gap-2 overflow-x-auto" aria-label="Days of the week">
        {days.map((d, i) => {
          const on = d === selected; const count = meals.filter((m) => m.date === d).length;
          return (
            <li key={d}><button aria-pressed={on} aria-label={`${long.format(dt(d))}${count ? `, ${count} meals` : ""}`} onClick={() => go(d)} className={cn("relative flex h-[52px] w-12 flex-col items-center justify-center rounded-2xl text-xs", on ? "bg-brand text-white" : "bg-card shadow-card")}>
              <span className={cn("text-[11px] font-semibold", on ? "text-mint" : "text-ink-2")}>{DOW[i]}</span><span className="text-base font-bold">{dt(d).getUTCDate()}</span>
              {count > 0 && !on && <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-brand" />}
            </button></li>
          );
        })}
      </ul>

      {dayMeals.length === 0 ? (
        <section className="mt-4 flex flex-col items-center rounded-lg bg-card p-5 text-center shadow-card">
          <div className="flex h-36 w-44 items-center justify-center rounded-xl bg-gradient-to-br from-mint/50 to-peach/40"><UtensilsCrossed className="size-12 text-brand" aria-hidden /></div>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-tint px-3 py-1 text-[11px] font-semibold"><CalendarDays className="size-3" aria-hidden />{longId.format(dt(selected))}</p>
          <h2 className="mt-3 text-xl font-bold tracking-[-0.5px]">Belum ada menu untuk hari ini</h2>
          <p className="mt-2 text-[13px] leading-5 text-ink-2">Rencanakan sarapan, makan siang, dan makan malam keluarga atau pilih langsung dari koleksi resep keluarga.</p>
          {canManage ? (
            <div className="mt-5 flex w-full flex-col gap-3">
              <Button size="lg" full onClick={() => setAdd("library")}><BookOpen className="mr-2 size-4" aria-hidden />Tambah dari Group Recipe Library</Button>
              <Button size="lg" variant="tonal" full onClick={() => setAdd("manual")}><PenLine className="mr-2 size-4" aria-hidden />Buat Menu Manual</Button>
            </div>
          ) : <p className="mt-4 text-xs text-ink-2">Only adults can plan meals.</p>}
        </section>
      ) : (
        <>
          <div className="mt-5 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">{selected === today ? "Today's Meals" : "Meals"} ({long.format(dt(selected))})</h2>
            <span className="text-xs text-ink-2">{dayMeals.length} {dayMeals.length === 1 ? "meal" : "meals"}</span>
          </div>
          <ul className="mt-3 flex flex-col gap-3">
            {dayMeals.map((m) => <MealCard key={m.id} meal={m} canManage={canManage} hasInventory={hasInventory} busy={busy} onGrocery={() => sync(m.ingredients)} onReplace={() => setReplacing(m)} onCook={() => setCooking(m)} onRemove={() => remove(m)} onChanged={() => router.refresh()} />)}
          </ul>
          {canManage && <div className="mt-3 flex gap-2"><Button variant="tint" full onClick={() => setAdd("library")}>+ From Library</Button><Button variant="tonal" full onClick={() => setAdd("manual")}>+ Manual</Button></div>}
        </>
      )}

      {planned.length > 0 && (
        <section aria-labelledby="week-h" className="mt-5 rounded-lg bg-card p-4 shadow-card">
          <div className="flex items-start gap-3">
            <span aria-hidden className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-peach/60 text-peach-strong"><ShoppingCart className="size-5" /></span>
            <div><h2 id="week-h" className="text-[15px] leading-5 font-bold">Weekly Ingredients Needed: {missingNames.size} Missing {missingNames.size === 1 ? "Item" : "Items"}</h2><p className="text-xs text-ink-2">Across {plannedDays} planned family {plannedDays === 1 ? "day" : "days"}</p></div>
          </div>
          {canManage && <Button size="lg" full disabled={busy || missingNames.size === 0} onClick={() => sync(planned.flatMap((m) => m.ingredients))} className="mt-3 bg-brand">Sync Missing Ingredients to Grocery List</Button>}
        </section>
      )}
      {note && <p role="status" className="mt-3 rounded-md bg-mint/30 px-4 py-3 text-xs font-semibold text-on-mint">{note} <Link href="/grocery" className="font-bold text-brand underline">Lihat Daftar Belanja</Link></p>}

      {(add || replacing) && <AddMealSheet householdId={householdId} day={replacing?.date ?? selected} mode={add ?? (replacing?.contentId ? "library" : "manual")} recipes={recipes} replacing={replacing ? { id: replacing.id, type: replacing.type } : null} onClose={() => { setAdd(null); setReplacing(null); }} onSaved={saved} />}
      {picking && <DatePickerSheet value={selected} today={today} onClose={() => setPicking(false)} onPick={(d) => { setPicking(false); go(d); }} />}
      {cooking && <CookSheet meal={cooking} onClose={() => setCooking(null)} onDone={() => { setCooking(null); router.refresh(); }} />}
    </main>
  );
}

function MealCard({ meal: m, canManage, hasInventory, busy, onGrocery, onReplace, onCook, onRemove, onChanged }: { meal: Meal; canManage: boolean; hasInventory: boolean; busy: boolean; onGrocery: () => void; onReplace: () => void; onCook: () => void; onRemove: () => void; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const missing = need(m);
  const avail = m.ingredients.filter((i) => i.status === "available").length;
  const confirms = m.ingredients.filter((i) => i.status === "confirm").length;
  return (
    <li className="rounded-lg bg-card p-3 shadow-card">
      <div className="flex gap-3">
        <div aria-hidden className="flex h-[94px] w-20 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-mint/50 to-peach/40"><UtensilsCrossed className="size-7 text-brand" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2"><p className={cn("text-[11px] font-bold", typeColor[m.type])}>{typeLabel[m.type]}</p>{m.cooked && <span className="rounded-full bg-mint/60 px-2 py-0.5 text-[10px] font-bold text-on-mint">Cooked</span>}</div>
          <p className="text-base leading-6 font-bold">{m.title}</p>
          <p className="text-xs text-ink-2">{m.servings} servings{m.ingredients.length ? ` • ${m.ingredients.length} ingredients` : ""}</p>
          {m.ingredients.length > 0 && !m.cooked && (
            missing.length > 0 ? <p className="mt-1 text-xs font-semibold text-peach-strong">Missing: {missing.map((i) => i.name).join(", ")}</p>
            : confirms > 0 ? <p className="mt-1 text-xs font-semibold text-ink-2">{confirms} to confirm</p>
            : <span className="mt-1 inline-block rounded-full bg-mint/70 px-2 py-0.5 text-[10px] font-bold text-on-mint">{avail}/{m.ingredients.length} ingredients available</span>
          )}
          {m.ingredients.length > 0 && !m.cooked && !hasInventory && <p className="mt-1 text-[11px] text-ink-2">Inventory is empty, so everything shows as missing.</p>}
        </div>
      </div>
      {canManage && !m.cooked && missing.length > 0 && <Button variant="tint" full disabled={busy} onClick={onGrocery} className="mt-3 text-brand">+ Add Missing to Grocery</Button>}
      <div className="mt-3 flex gap-2">
        {m.contentId ? <Button href={`/articles/${m.contentId}`} variant="tonal" full>View Recipe</Button> : m.ingredients.length > 0 && <Button variant="tonal" full onClick={() => setOpen((o) => !o)} aria-expanded={open}>Ingredients</Button>}
        {canManage && !m.cooked && <Button variant="tint" full onClick={onReplace} className="text-brand">Replace Meal</Button>}
      </div>
      {m.contentId && m.ingredients.length > 0 && <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-2 flex w-full items-center justify-center gap-1 text-xs font-bold text-ink-2">{open ? "Hide" : "Show"} ingredients<ChevronDown className={cn("size-3.5", open && "rotate-180")} aria-hidden /></button>}
      {open && (
        <ul className="mt-2 flex flex-col gap-2">
          {m.ingredients.map((i) => <IngredientRow key={i.id} ing={i} canManage={canManage && !m.cooked} onChanged={onChanged} />)}
        </ul>
      )}
      {canManage && (
        <div className="mt-3 flex gap-2">
          {!m.cooked && <Button full onClick={onCook}>Mark as Cooked</Button>}
          <button onClick={onRemove} className="h-10 shrink-0 rounded-full px-4 text-xs font-bold text-danger">Remove</button>
        </div>
      )}
    </li>
  );
}

function IngredientRow({ ing, canManage, onChanged }: { ing: MealIngredient; canManage: boolean; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  async function confirm() {
    if (!ing.candidate) return;
    setBusy(true);
    await createClient().from("meal_ingredients").update({ inventory_item_id: ing.candidate.id }).eq("id", ing.id);
    setBusy(false); onChanged();
  }
  return (
    <li className="flex flex-col gap-1.5 rounded-md bg-canvas-alt px-3 py-2.5 text-[13px]">
      <div className="flex items-center justify-between gap-2"><span className="min-w-0">{fmtQty(ing.quantity, ing.unit)} {ing.name}</span><span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold", chip[ing.status])}>{chipText[ing.status]}</span></div>
      {ing.status === "confirm" && ing.candidate && (
        <div className="flex items-center justify-between gap-2 text-xs text-ink-2">
          <span>{ing.unitMismatch ? `Different unit from ${ing.candidate.name} (${fmtQty(ing.candidate.quantity, ing.candidate.unit)} in stock)` : `Same as “${ing.candidate.name}” (${fmtQty(ing.candidate.quantity, ing.candidate.unit)} in stock)?`}</span>
          {canManage && !ing.unitMismatch && <button disabled={busy} onClick={confirm} className="shrink-0 rounded-full bg-mint px-3 py-1 text-[11px] font-bold text-on-mint">Yes, use it</button>}
        </div>
      )}
      {ing.status === "insufficient" && ing.shortBy !== null && <p className="text-xs text-ink-2">Short by {fmtQty(ing.shortBy, ing.unit)}</p>}
    </li>
  );
}

function CookSheet({ meal, onClose, onDone }: { meal: Meal; onClose: () => void; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uses = meal.ingredients.filter((i) => i.matchedId && i.quantity !== null && i.status !== "confirm");
  async function confirm() {
    setBusy(true); setError(null);
    const { error } = await createClient().rpc("complete_meal", { p_meal_id: meal.id });
    if (error) { setError("Couldn't mark this meal as cooked. Please try again."); setBusy(false); return; }
    onDone();
  }
  return (
    <BottomSheet title="Mark as Cooked" onClose={onClose}>
      <SheetBody>
        <p className="text-sm text-ink-2">“{meal.title}” will use these ingredients from your Inventory. This can&apos;t be undone here, but you can adjust stock in Inventory.</p>
        {uses.length > 0 ? <ul className="mt-3 flex flex-col gap-2">{uses.map((i) => <li key={i.id} className="flex justify-between rounded-md bg-canvas-alt px-3 py-2.5 text-[13px]"><span>{i.name}</span><span className="font-bold">−{fmtQty(i.quantity, i.unit)}</span></li>)}</ul> : <p className="mt-3 rounded-md bg-canvas-alt p-3 text-[13px] text-ink-2">No ingredients are linked to Inventory, so no stock will change.</p>}
        <p className="mt-3 text-[11px] text-ink-2">Only ingredients linked to an Inventory item with the same unit are deducted, and never below 0.</p>
        {error && <p role="alert" className="mt-3 text-xs font-semibold text-danger">{error}</p>}
      </SheetBody>
      <SheetFooter><div className="flex gap-3"><Button variant="tonal" size="lg" full onClick={onClose}>Cancel</Button><Button size="lg" full disabled={busy} onClick={confirm}>{busy ? "Saving…" : "Confirm & Deduct"}</Button></div></SheetFooter>
    </BottomSheet>
  );
}
