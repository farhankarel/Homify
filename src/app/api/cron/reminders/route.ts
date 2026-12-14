import { createClient } from "@supabase/supabase-js";
import { sendNotification, setVapidDetails } from "web-push";

export const maxDuration = 30;

type Row = { o_id: string; o_title: string; o_due: string; o_endpoint: string; o_p256dh: string; o_auth: string };
const timeFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false });

/**
 * Called every minute by the database scheduler (pg_cron + pg_net) with `Authorization: Bearer $CRON_SECRET`.
 * Claims activities whose set time has arrived and that have an assignee with a registered device, then sends a Web Push to each device.
 * Uses the publishable key only: the claim function itself is gated by the same secret (no service-role key anywhere).
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET, pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!secret || !pub || !priv || !url || !key) return Response.json({ error: "not configured" }, { status: 500 });
  if (req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ error: "unauthorized" }, { status: 401 });

  setVapidDetails("https://homify-pearl-six.vercel.app", pub, priv);
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.rpc("claim_due_reminders", { p_secret: secret });
  if (error) return Response.json({ error: "claim failed" }, { status: 500 });

  const rows = (data ?? []) as Row[];
  let sent = 0, dropped = 0;
  await Promise.all(rows.map(async (r) => {
    const payload = JSON.stringify({ title: `Waktunya: ${r.o_title}`, body: `Dijadwalkan pukul ${timeFmt.format(new Date(r.o_due))}. Ketuk untuk membuka.`, url: "/home", tag: r.o_id });
    try { await sendNotification({ endpoint: r.o_endpoint, keys: { p256dh: r.o_p256dh, auth: r.o_auth } }, payload, { TTL: 600 }); sent++; }
    catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) { await supabase.rpc("drop_push_subscription", { p_secret: secret, p_endpoint: r.o_endpoint }); dropped++; } // device unsubscribed
    }
  }));
  return Response.json({ due: rows.length, sent, dropped });
}
