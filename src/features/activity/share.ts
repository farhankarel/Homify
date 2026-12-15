import { dayLabel, jakartaDay, jakartaTime, monthLabel, shortDayLabel, weekLabel, weekdayLabel, type CalendarView } from "@/features/home/day";
import type { Occurrence } from "@/features/home/occurrences";

const MAX = 1800; // keep the wa.me link comfortably short

/** WhatsApp message for the activities currently shown (one room, optional assignee filter), grouped by day for week/month. */
export function activityShareText({ view, day, room, who, occs, nameOf, link }: { link?: string; view: CalendarView; day: string; room: string; who: string | null; occs: Occurrence[]; nameOf: (id: string) => string | undefined }) {
  const period = view === "day" ? dayLabel(day) : view === "week" ? weekLabel(day) : monthLabel(day);
  const head = [`*Aktivitas Homify — ${room}*`, period, ...(who ? [`Penanggung jawab: ${who}`] : []), ""];
  const sorted = [...occs].sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const line = (o: Occurrence) => `${o.done ? "✅" : "⬜"} ${o.hasTime ? `${jakartaTime(o.dueAt)} ` : ""}${o.title}${o.assignedIds.length ? ` (${o.assignedIds.map((i) => nameOf(i)).filter(Boolean).join(", ")})` : ""}`;
  const out: string[] = [];
  let lastDay = "";
  let used = head.join("\n").length + (link ? link.length + 30 : 0);
  let shown = 0;
  for (const o of sorted) {
    const d = jakartaDay(o.dueAt);
    const chunk = [...(view !== "day" && d !== lastDay ? [`${out.length ? "\n" : ""}*${weekdayLabel(d)}, ${shortDayLabel(d)}*`] : []), line(o)];
    const len = chunk.join("\n").length + 1;
    if (used + len > MAX) break;
    out.push(...chunk); used += len; shown++; lastDay = d;
  }
  if (shown < sorted.length) out.push(`\n…dan ${sorted.length - shown} aktivitas lainnya`);
  return [...head, ...out, "", ...(link ? [`Lihat detail di Homify: ${link}`] : ["Dibagikan dari Homify"])].join("\n");
}
export const whatsappShareUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
