import { daysBetween, jakartaDay } from "@/features/home/day";

export function savedLabel(createdAtISO: string, today: string) {
  const n = daysBetween(jakartaDay(createdAtISO), today);
  return n <= 0 ? "Saved today" : n === 1 ? "Saved yesterday" : `Saved ${n} days ago`;
}
