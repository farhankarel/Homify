import { NextResponse, type NextRequest } from "next/server";
import { fetchImage, findMeta } from "@/lib/link-meta";
import { createClient } from "@/lib/supabase/server";

/**
 * Keeps our own copy of a saved link's thumbnail: finds the link's image, downloads it, stores it in the `library-covers`
 * bucket (<household>/<content>.<ext>) and points `contents.thumbnail_url` at it. Only owner/adults (storage + table RLS).
 * Returns { url } or { url: null } when the link has no usable image.
 */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) return NextResponse.json({ url: null }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  const id = body?.id ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ url: null }, { status: 400 });

  const { data: row } = await supabase.from("contents").select("id, household_id, source_url").eq("id", id).maybeSingle();
  if (!row?.source_url) return NextResponse.json({ url: null });
  const meta = await findMeta(row.source_url as string).catch(() => null);
  const img = meta?.image ? await fetchImage(meta.image) : null;
  if (!img) return NextResponse.json({ url: null });

  const path = `${row.household_id}/${row.id}-link.${img.ext}`;
  const up = await supabase.storage.from("library-covers").upload(path, img.bytes, { contentType: img.type, upsert: true });
  if (up.error) return NextResponse.json({ url: null }, { status: 403 });
  const url = `${supabase.storage.from("library-covers").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
  const { error } = await supabase.from("contents").update({ thumbnail_url: url }).eq("id", id);
  if (error) return NextResponse.json({ url: null }, { status: 403 });
  return NextResponse.json({ url });
}
