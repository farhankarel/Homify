import { addDays, jakartaDay } from "@/features/home/day";
import type { Occurrence } from "@/features/home/occurrences";

export type Range = { from: string; to: string };
const within = (o: Occurrence, r: Range) => { const d = jakartaDay(o.dueAt); return d >= r.from && d <= r.to; };

/** Counts for a set of occurrences inside a Jakarta-day range. pending = not done and not yet due; overdue = not done and past due. */
export function summarize(occ: Occurrence[], r: Range, nowMs: number) {
  const list = occ.filter((o) => within(o, r));
  const done = list.filter((o) => o.done).length;
  const overdue = list.filter((o) => !o.done && new Date(o.dueAt).getTime() < nowMs).length;
  return { total: list.length, done, overdue, pending: list.length - done - overdue, rate: list.length ? Math.round((done * 100) / list.length) : 0 };
}

export type Bar = { label: string; done: number; total: number };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** Mon–Sun bars for the week starting `weekFrom`. */
export function dailyBars(occ: Occurrence[], weekFrom: string): Bar[] {
  return DAYS.map((label, i) => {
    const day = addDays(weekFrom, i); const list = occ.filter((o) => jakartaDay(o.dueAt) === day);
    return { label, total: list.length, done: list.filter((o) => o.done).length };
  });
}
/** Four weekly bars ending with the week starting `weekFrom` (W1 oldest). */
export function weeklyBars(occ: Occurrence[], weekFrom: string): Bar[] {
  return [3, 2, 1, 0].map((back, i) => {
    const from = addDays(weekFrom, -7 * back); const list = occ.filter((o) => within(o, { from, to: addDays(from, 6) }));
    return { label: `W${i + 1}`, total: list.length, done: list.filter((o) => o.done).length };
  });
}
