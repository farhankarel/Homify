import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Best-effort title and thumbnail for a pasted link (oEmbed for YouTube/TikTok, og:title/og:image otherwise).
 * Signed-in users only. Never throws to the client: a miss returns { title: null, image: null }.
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

type Meta = { title: string | null; image: string | null };
const cleanImage = (src: string | undefined | null, base: string): string | null => {
  if (!src) return null;
  try { const u = new URL(decode(src), base); return (u.protocol === "https:" || u.protocol === "http:") && u.toString().length <= 1000 ? u.toString() : null; } catch { return null; }
};
const metaTag = (html: string, prop: string) =>
  (html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']+)["']`, "i")) ?? html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${prop}["']`, "i")))?.[1];
const youtubeId = (u: URL) => (u.hostname === "youtu.be" ? u.pathname.slice(1) : u.pathname.startsWith("/shorts/") ? u.pathname.split("/")[2] : u.searchParams.get("v")) || null;

async function findMeta(raw: string): Promise<Meta> {
  const u = new URL(raw);
  const h = u.hostname.toLowerCase();
  const out: Meta = { title: null, image: null };
  const oembed = h.includes("tiktok.") ? `https://www.tiktok.com/oembed?url=${encodeURIComponent(raw)}`
    : h.includes("youtube.") || h === "youtu.be" ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(raw)}` : null;
  if (oembed) {
    const res = await get(oembed).catch(() => null);
    const j = res ? ((await res.json().catch(() => null)) as { title?: string; thumbnail_url?: string } | null) : null;
    if (j?.title) out.title = decode(j.title);
    out.image = cleanImage(j?.thumbnail_url, raw);
  }
  if (!out.image && (h.includes("youtube.") || h === "youtu.be")) { const id = youtubeId(u); if (id && /^[\w-]{6,20}$/.test(id)) out.image = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; }
  if (out.title && out.image) return out;
  const res = await get(raw).catch(() => null);
  if (!res) return out;
  const html = (await res.text()).slice(0, 400_000);
  if (!out.title) { const t = metaTag(html, "og:title") ?? html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]; out.title = t ? decode(t) : null; }
  if (!out.image) out.image = cleanImage(metaTag(html, "og:image") ?? metaTag(html, "og:image:url") ?? metaTag(html, "twitter:image"), res.url || raw);
  return out;
}

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return NextResponse.json({ title: null }, { status: 401 });
  const url = req.nextUrl.searchParams.get("url") ?? "";
  let meta: Meta = { title: null, image: null };
  try { new URL(url); meta = await findMeta(url); } catch { /* unreachable or invalid */ }
  return NextResponse.json({ title: meta.title?.slice(0, 120) || null, image: meta.image });
}
