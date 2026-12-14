// Day math for the Home screen. The product is Indonesia-based (no DST), so "a day" is a Jakarta calendar day.
// Must match the p_tz default of the ensure_occurrences() SQL function.
const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" });
const timeFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false });
const labelFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });

export const jakartaDay = (d: Date | string) => dayFmt.format(new Date(d)); // YYYY-MM-DD
export const jakartaTime = (iso: string) => timeFmt.format(new Date(iso)); // HH:MM
export const dayStartISO = (day: string) => `${day}T00:00:00+07:00`;

const utc = (day: string) => { const [y, m, d] = day.split("-").map(Number); return Date.UTC(y, m - 1, d); };
export const addDays = (day: string, n: number) => new Date(utc(day) + n * 86400000).toISOString().slice(0, 10);
export const dayLabel = (day: string) => labelFmt.format(new Date(utc(day)));
/** Monday–Sunday week containing `day`. */
export function weekRange(day: string) {
  const dow = new Date(utc(day)).getUTCDay();
  const from = addDays(day, -((dow + 6) % 7));
  return { from, to: addDays(from, 6) };
}

const clockFmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jakarta", hour: "numeric", minute: "2-digit", hour12: true });
const shortFmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" });
/** "Today, 9:30 AM" / "Yesterday, 6:15 PM" / "8 Dec, 7:00 AM". */
export function relativeDayTime(iso: string, today: string) {
  const d = jakartaDay(iso);
  const when = d === today ? "Today" : d === addDays(today, -1) ? "Yesterday" : d === addDays(today, 1) ? "Tomorrow" : shortFmt.format(new Date(iso));
  return `${when}, ${clockFmt.format(new Date(iso))}`;
}

/** Whole Jakarta days from `a` to `b` (YYYY-MM-DD). */
export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 86400000);

export type CalendarView = "day" | "week" | "month";
/** First and last day of the month containing `day`. */
export function monthRange(day: string) {
  const [y, m] = day.split("-").map(Number);
  return { from: `${y}-${String(m).padStart(2, "0")}-01`, to: new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10) };
}
/** Same day-of-month `n` months later (clamped to the month's last day). */
export function addMonths(day: string, n: number) {
  const [y, m, d] = day.split("-").map(Number); const t = y * 12 + (m - 1) + n; const ny = Math.floor(t / 12), nm = (t % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}
/** The inclusive range shown by a calendar view around `day`. */
export const viewRange = (view: CalendarView, day: string) => (view === "day" ? { from: day, to: day } : view === "week" ? weekRange(day) : monthRange(day));
const monthFmt = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", month: "long", year: "numeric" });
const shortDayFmt = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", day: "numeric", month: "short" });
const weekdayFmt = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", weekday: "long" });
export const monthLabel = (day: string) => monthFmt.format(new Date(utc(day)));
export const weekLabel = (day: string) => { const { from, to } = weekRange(day); return `${shortDayFmt.format(new Date(utc(from)))} – ${shortDayFmt.format(new Date(utc(to)))} ${to.slice(0, 4)}`; };
export const weekdayLabel = (day: string) => weekdayFmt.format(new Date(utc(day)));
export const shortDayLabel = (day: string) => shortDayFmt.format(new Date(utc(day)));
