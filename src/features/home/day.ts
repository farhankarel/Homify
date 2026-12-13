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
