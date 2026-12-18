import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActivityRow, Member, Role, Room } from "./types";

/** Signed-in user's household context for Activity pages. Must run inside <Suspense> (reads cookies). */
export async function getActivityContext() {
  const supabase = await createClient();
  // getClaims verifies the JWT locally against the project's public key (no Auth round trip), unlike getUser().
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub;
  if (!userId) redirect("/welcome");
  const { data: me } = await supabase.from("household_members")
    .select("id, household_id, role, households(name)").eq("user_id", userId).limit(1).maybeSingle();
  if (!me) redirect("/setup");
  const householdId = me.household_id as string;
  const [{ data: memberRows }, { data: roomRows }] = await Promise.all([
    supabase.from("household_members").select("id, display_name, user_id, role, created_at").eq("household_id", householdId).order("created_at"),
    supabase.from("rooms").select("id, name, category").eq("household_id", householdId).order("created_at"),
  ]);
  const members: Member[] = (memberRows ?? []).map((m) => ({ id: m.id, name: m.display_name, isMe: m.user_id === userId, role: m.role as Role, joinedAt: m.created_at as string }));
  const rooms: Room[] = (roomRows ?? []).map((r) => ({ id: r.id, name: r.name, category: r.category }));
  return {
    supabase, userId, householdId, myMemberId: me.id as string,
    householdName: (me.households as unknown as { name: string } | null)?.name ?? "My home",
    myRole: me.role as Role, isOwner: me.role === "owner",
    canManage: me.role === "owner" || me.role === "adult", members, rooms,
  };
}

const COLUMNS = "id, title, description, room_id, assigned_member_ids, start_at, recurrence_rule, has_time, reward_stars";
type Raw = { id: string; title: string; description: string | null; room_id: string | null; assigned_member_ids: string[] | null; start_at: string; recurrence_rule: string | null; has_time: boolean; reward_stars: number };
export const toActivityRow = (a: Raw): ActivityRow => ({
  id: a.id, title: a.title, note: a.description, roomId: a.room_id, assignedIds: a.assigned_member_ids ?? [],
  startAt: a.start_at, rule: a.recurrence_rule, hasTime: a.has_time, reward: a.reward_stars,
});

export async function listActivities(ctx: Awaited<ReturnType<typeof getActivityContext>>): Promise<ActivityRow[]> {
  const { data } = await ctx.supabase.from("activities").select(COLUMNS)
    .eq("household_id", ctx.householdId).eq("is_active", true).order("created_at");
  return (data as Raw[] | null ?? []).map(toActivityRow);
}

export async function getActivity(ctx: Awaited<ReturnType<typeof getActivityContext>>, id: string) {
  const { data } = await ctx.supabase.from("activities").select(`${COLUMNS}, related_content_id, catalog_key`)
    .eq("household_id", ctx.householdId).eq("id", id).maybeSingle();
  if (!data) return null;
  const { data: links } = await ctx.supabase.from("activity_inventory_items").select("inventory_item_id").eq("activity_id", id);
  return {
    activity: toActivityRow(data as Raw),
    contentId: (data as { related_content_id: string | null }).related_content_id,
    catalogKey: (data as { catalog_key: string | null }).catalog_key,
    inventoryIds: (links ?? []).map((l) => l.inventory_item_id as string),
  };
}

export async function getFormOptions(ctx: Awaited<ReturnType<typeof getActivityContext>>) {
  const [{ data: inv }, { data: lib }] = await Promise.all([
    ctx.supabase.from("inventory_items").select("id, name, location, category, quantity, unit").eq("household_id", ctx.householdId).order("name"),
    ctx.supabase.from("contents").select("id, title, platform, category, thumbnail_url").eq("household_id", ctx.householdId).order("created_at", { ascending: false }),
  ]);
  return {
    inventory: (inv ?? []).map((i) => ({ id: i.id, name: i.name, location: i.location, category: i.category, quantity: Number(i.quantity), unit: i.unit })),
    library: (lib ?? []).map((c) => ({ id: c.id, title: c.title, platform: c.platform, category: c.category, thumbnail: c.thumbnail_url })),
  };
}

/** "<catalog_key>:<room_id>" of the catalog activities this household already has (so the catalog can mark them). */
export async function listCatalogAdded(ctx: Awaited<ReturnType<typeof getActivityContext>>): Promise<string[]> {
  const { data } = await ctx.supabase.from("activities").select("catalog_key, room_id").eq("household_id", ctx.householdId).eq("is_active", true).not("catalog_key", "is", null);
  return (data ?? []).map((a) => `${a.catalog_key}:${a.room_id}`);
}
