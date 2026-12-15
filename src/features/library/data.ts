import "server-only";
import type { getActivityContext } from "@/features/activity/data";
import type { Folder, LibraryItem } from "./types";

const COLUMNS = "id, title, source_url, platform, category, tags, description, servings, folder_id, thumbnail_url, cover_image, created_at";
type Raw = { id: string; title: string; source_url: string | null; platform: string | null; category: string | null; tags: string[] | null; description: string | null; servings: number | null; folder_id: string | null; thumbnail_url: string | null; cover_image: string | null; created_at: string };
const map = (r: Raw): LibraryItem => ({ id: r.id, title: r.title, sourceUrl: r.source_url, platform: r.platform, category: r.category, tags: r.tags ?? [], notes: r.description, servings: r.servings, folderId: r.folder_id, thumbnail: r.thumbnail_url, cover: r.cover_image, createdAt: r.created_at });

export async function listLibrary(ctx: Awaited<ReturnType<typeof getActivityContext>>): Promise<LibraryItem[]> {
  const { data } = await ctx.supabase.from("contents").select(COLUMNS).eq("household_id", ctx.householdId).order("created_at", { ascending: false });
  return ((data ?? []) as Raw[]).map(map);
}
export async function getLibraryItem(ctx: Awaited<ReturnType<typeof getActivityContext>>, id: string): Promise<LibraryItem | null> {
  const { data } = await ctx.supabase.from("contents").select(COLUMNS).eq("household_id", ctx.householdId).eq("id", id).maybeSingle();
  return data ? map(data as Raw) : null;
}

export type Detail = { ingredients: { text: string; name: string; quantity: number | null; unit: string | null }[]; steps: string[] };
export async function getLibraryDetail(ctx: Awaited<ReturnType<typeof getActivityContext>>, id: string): Promise<Detail> {
  const [ing, st] = await Promise.all([
    ctx.supabase.from("content_ingredients").select("text, name, quantity, unit").eq("content_id", id).order("position"),
    ctx.supabase.from("content_steps").select("instruction").eq("content_id", id).order("position"),
  ]);
  return { ingredients: (ing.data ?? []).map((r) => ({ text: r.text as string, name: r.name as string, quantity: r.quantity === null ? null : Number(r.quantity), unit: r.unit as string | null })), steps: (st.data ?? []).map((r) => r.instruction as string) };
}

export async function listFolders(ctx: Awaited<ReturnType<typeof getActivityContext>>): Promise<Folder[]> {
  const { data } = await ctx.supabase.from("library_folders").select("id, name").eq("household_id", ctx.householdId).order("created_at");
  return (data ?? []).map((f) => ({ id: f.id as string, name: f.name as string }));
}
