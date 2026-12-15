import type { SupabaseClient } from "@supabase/supabase-js";

export type BabyGroup = "0-6" | "6-12";
type Row = { title: string; rule: string; time: string | null; note: string };
const D = "FREQ=DAILY";

/** Daily rhythm for a baby from birth to 6 months (the 1–3 and 3–6 month guides merged). Focus: feeding, sleep & bonding. */
const ROUTINE_0_6: Row[] = [
  { title: "Bangun pagi", rule: D, time: "06:30", note: "Mengikuti bayi, sekitar 06.00–07.00" },
  { title: "Menyusui", rule: D, time: null, note: "On demand" },
  { title: "Ganti popok", rule: D, time: null, note: "Setiap basah/kotor" },
  { title: "Mandi", rule: "FREQ=WEEKLY;BYDAY=MO,WE,FR", time: null, note: "2–3 kali seminggu" },
  { title: "Tummy time", rule: D, time: null, note: "Beberapa sesi setiap hari" },
  { title: "Bermain / bonding", rule: D, time: null, note: "Saat bayi terjaga" },
  { title: "Membaca buku", rule: D, time: null, note: "3–5 menit setiap hari" },
  { title: "Tidur siang", rule: D, time: null, note: "Beberapa kali, umumnya 3–4 kali" },
  { title: "Menyusui sore", rule: D, time: "17:00", note: "Sesuai permintaan" },
  { title: "Rutinitas malam", rule: D, time: "19:00", note: "Redupkan lampu, mandi/lap badan, menyusui, tidur" },
];

/** Daily schedule for 6–12 months (the 6–9 and 9–12 month guides merged). Focus: MPASI, routine & independence. */
const ROUTINE_6_12: Row[] = [
  { title: "Bangun dan menyusui", rule: D, time: "06:00", note: "" },
  { title: "MPASI pagi / sarapan", rule: D, time: "07:00", note: "" },
  { title: "Bermain dan stimulasi", rule: D, time: "08:00", note: "" },
  { title: "Tidur siang pagi", rule: D, time: "09:00", note: "" },
  { title: "Menyusui pagi", rule: D, time: "10:00", note: "" },
  { title: "MPASI / makan siang", rule: D, time: "12:00", note: "" },
  { title: "Tidur siang", rule: D, time: "13:00", note: "" },
  { title: "Menyusui siang", rule: D, time: "14:00", note: "9–12 bulan: sekitar 14.30" },
  { title: "Bermain / snack", rule: D, time: "15:00", note: "Snack sesuai kebutuhan (9–12 bulan)" },
  { title: "MPASI sore / makan malam", rule: D, time: "17:00", note: "9–12 bulan: sekitar 17.30" },
  { title: "Mandi", rule: D, time: "18:00", note: "" },
  { title: "Menyusui dan bedtime routine", rule: D, time: "19:00", note: "" },
  { title: "Tidur malam", rule: D, time: "19:30", note: "" },
];

export const BABY_ROUTINES: Record<BabyGroup, Row[]> = { "0-6": ROUTINE_0_6, "6-12": ROUTINE_6_12 };

/** Which baby routine set fits a birth date (YYYY-MM-DD); null when the child is 12 months or older. A future (expected) date counts as newborn. */
export function babyGroup(birthDate: string | null | undefined, now: Date): BabyGroup | null {
  if (!birthDate) return null;
  const [y, m, d] = birthDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  let months = (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
  if (now.getDate() < d) months -= 1;
  if (months < 6) return "0-6";
  if (months < 12) return "6-12";
  return null;
}

/**
 * Adds the age-matched baby routine for a child to the household's Kids Room (the first room of category "Kids Room";
 * created when there is none). Titles carry the child's name, so siblings don't clash, and a re-run adds nothing twice.
 * Browser-side: call from event handlers only (reads the current time). Returns how many activities were created.
 */
export async function seedBabyRoutines(supabase: SupabaseClient, householdId: string, child: { name: string; birthDate: string | null }) {
  const group = babyGroup(child.birthDate, new Date());
  if (!group) return 0;
  const rooms = await supabase.from("rooms").select("id").eq("household_id", householdId).eq("category", "Kids Room").order("created_at").limit(1);
  if (rooms.error) throw new Error(rooms.error.message);
  let roomId = rooms.data?.[0]?.id as string | undefined;
  if (!roomId) {
    const made = await supabase.from("rooms").insert({ household_id: householdId, name: "Kids Room", category: "Kids Room" }).select("id").single();
    if (made.error) throw new Error(made.error.message);
    roomId = made.data.id as string;
  }
  const label = child.name.trim().slice(0, 30);
  const rows = BABY_ROUTINES[group].map((r) => ({ ...r, full: label ? `${r.title} (${label})` : r.title }));
  const existing = await supabase.from("activities").select("title").eq("room_id", roomId).eq("is_active", true).in("title", rows.map((r) => r.full));
  if (existing.error) throw new Error(existing.error.message);
  const have = new Set((existing.data ?? []).map((a) => a.title as string));
  const now = new Date();
  const insert = rows.filter((r) => !have.has(r.full)).map((r) => {
    const [h, m] = (r.time ?? "09:00").split(":").map(Number);
    return {
      household_id: householdId, room_id: roomId, title: r.full, description: r.note || null,
      start_at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m).toISOString(),
      recurrence_rule: r.rule, reward_stars: 1, has_time: r.time != null,
    };
  });
  if (insert.length) {
    const { error } = await supabase.from("activities").insert(insert);
    if (error) throw new Error(error.message);
  }
  return insert.length;
}
