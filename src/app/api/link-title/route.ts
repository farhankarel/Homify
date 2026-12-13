import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Best-effort title for a pasted link (oEmbed for YouTube/TikTok, og:title/<title> otherwise).
 * Signed-in users only. Never throws to the client: a miss returns { title: null }.
 */
const PRIVATE = /^(localhost|.*\.local|.*\.internal|0\.0\.0\.0|127\..*|10\..*|192\.168\..*|169\.254\..*|172\.(1[6-9]|2\d|3[01])\..*|\[.*\]|metadata\.google\.internal)$/i;
const safeHost = (u: URL) => (u.protocol === "https:" || u.protocol === "http:") && !PRIVATE.test(u.hostname) && u.hostname.includes(".") && !/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname);

async function get(url: string, hops = 3): Promise<Response | null> {
  const u = new URL(url);
  if (!safeHost(u)) return null;
  const res = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(6000), headers: { "user-agent": "Mozilla/5.0 (compatible; HomifyBot/1.0)", accept: "text/html,application/json" } });
  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get("location");
    return loc && hops > 0 ? get(new URL(loc, u).toString(), hops - 1) : null;
  }
  return res.ok ? res : null;
}
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

async function findTitle(raw: string): Promise<string | null> {
  const u = new URL(raw);
  const h = u.hostname.toLowerCase();
  const oembed = h.includes("tiktok.") ? `https://www.tiktok.com/oembed?url=${encodeURIComponent(raw)}`
    : h.includes("youtube.") || h === "youtu.be" ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(raw)}` : null;
  if (oembed) {
    const res = await get(oembed).catch(() => null);
    const j = res ? ((await res.json().catch(() => null)) as { title?: string } | null) : null;
    if (j?.title) return decode(j.title);
  }
  const res = await get(raw).catch(() => null);
  if (!res) return null;
  const html = (await res.text()).slice(0, 400_000);
  const og = html.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:title["']/i);
  const t = og?.[1] ?? html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
  return t ? decode(t) : null;
}

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return NextResponse.json({ title: null }, { status: 401 });
  const url = req.nextUrl.searchParams.get("url") ?? "";
  let title: string | null = null;
  try { new URL(url); title = (await findTitle(url))?.slice(0, 120) || null; } catch { /* unreachable or invalid */ }
  return NextResponse.json({ title });
}
