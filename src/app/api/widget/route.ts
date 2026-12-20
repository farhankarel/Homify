import { createClient } from "@supabase/supabase-js";

/**
 * Read-only summary for the iOS (Scriptable) widget: `GET /api/widget` with `Authorization: Bearer <personal widget token>`.
 * The token is created in Family settings; only its hash is stored. Uses the publishable key; widget_summary() is gated by the token.
 */
export async function GET(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return Response.json({ error: "not configured" }, { status: 500 });
  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token) return Response.json({ error: "unauthorized" }, { status: 401 });
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.rpc("widget_summary", { p_token: token });
  if (error) return Response.json({ error: error.code === "42501" ? "unauthorized" : "failed" }, { status: error.code === "42501" ? 401 : 500, headers: { "Cache-Control": "no-store" } });
  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
}
