import { NextResponse, type NextRequest } from "next/server";
import { findMeta, type Meta } from "@/lib/link-meta";
import { createClient } from "@/lib/supabase/server";

/**
 * Best-effort title and thumbnail for a pasted link (oEmbed for YouTube/TikTok, og:title/og:image otherwise).
 * Signed-in users only. Never throws to the client: a miss returns { title: null, image: null }.
 */
export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return NextResponse.json({ title: null, image: null }, { status: 401 });
  const url = req.nextUrl.searchParams.get("url") ?? "";
  let meta: Meta = { title: null, image: null };
  try { new URL(url); meta = await findMeta(url); } catch { /* unreachable or invalid */ }
  return NextResponse.json({ title: meta.title?.slice(0, 120) || null, image: meta.image });
}
