import type { SupabaseClient } from "@supabase/supabase-js";

export type ExploreArticle = { slug: string; title: string; category: string; topics: string[]; readMinutes: number; intro: string; steps: string[] };
const COLS = "slug, title, category, topics, read_minutes, intro, steps";
type Raw = { slug: string; title: string; category: string; topics: string[]; read_minutes: number; intro: string; steps: string[] };
const map = (r: Raw): ExploreArticle => ({ slug: r.slug, title: r.title, category: r.category, topics: r.topics, readMinutes: r.read_minutes, intro: r.intro, steps: r.steps });

export async function listExplore(supabase: SupabaseClient): Promise<ExploreArticle[]> {
  const { data } = await supabase.from("explore_articles").select(COLS).order("position");
  return ((data ?? []) as Raw[]).map(map);
}
export async function getExplore(supabase: SupabaseClient, slug: string): Promise<ExploreArticle | null> {
  const { data } = await supabase.from("explore_articles").select(COLS).eq("slug", slug).maybeSingle();
  return data ? map(data as Raw) : null;
}
/** Explore articles connected to an activity through its catalog topic. */
export async function exploreForTopic(supabase: SupabaseClient, topic: string | null): Promise<ExploreArticle[]> {
  if (!topic) return [];
  const { data } = await supabase.from("explore_articles").select(COLS).contains("topics", [topic]).order("position");
  return ((data ?? []) as Raw[]).map(map);
}
