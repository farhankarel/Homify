import "server-only";
import type { getActivityContext } from "@/features/activity/data";
import type { LibraryItem } from "./types";

const COLUMNS = "id, title, source_url, platform, category, tags, description, created_at";
type Raw = { id: string; title: string; source_url: string | null; platform: string | null; category: string | null; tags: string[] | null; description: string | null; created_at: string };
const map = (r: Raw): LibraryItem => ({ id: r.id, title: r.title, sourceUrl: r.source_url, platform: r.platform, category: r.category, tags: r.tags ?? [], notes: r.description, createdAt: r.created_at });

export async function listLibrary(ctx: Awaited<ReturnType<typeof getActivityContext>>): Promise<LibraryItem[]> {
  const { data } = await ctx.supabase.from("contents").select(COLUMNS).eq("household_id", ctx.householdId).order("created_at", { ascending: false });
  return ((data ?? []) as Raw[]).map(map);
}
export async function getLibraryItem(ctx: Awaited<ReturnType<typeof getActivityContext>>, id: string): Promise<LibraryItem | null> {
  const { data } = await ctx.supabase.from("contents").select(COLUMNS).eq("household_id", ctx.householdId).eq("id", id).maybeSingle();
  return data ? map(data as Raw) : null;
}

export type Detail = { ingredients: string[]; steps: string[] };
export async function getLibraryDetail(ctx: Awaited<ReturnType<typeof getActivityContext>>, id: string): Promise<Detail> {
  const [ing, st] = await Promise.all([
    ctx.supabase.from("content_ingredients").select("text").eq("content_id", id).order("position"),
    ctx.supabase.from("content_steps").select("instruction").eq("content_id", id).order("position"),
  ]);
  return { ingredients: (ing.data ?? []).map((r) => r.text as string), steps: (st.data ?? []).map((r) => r.instruction as string) };
}
