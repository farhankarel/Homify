import type { Tone } from "@/components/shared/badge";

/** Recurrence is stored as a small RRULE subset: FREQ=DAILY | FREQ=WEEKLY[;BYDAY=MO,WE] | FREQ=MONTHLY. null = one-time. */
export type RepeatKey = "never" | "daily" | "weekly" | "weekdays" | "monthly";

export const REPEAT_OPTIONS: { key: RepeatKey; label: string }[] = [
  { key: "never", label: "Never" }, { key: "daily", label: "Daily" }, { key: "weekly", label: "Weekly" },
  { key: "weekdays", label: "Mon-Fri" }, { key: "monthly", label: "Monthly" },
];

const DAY_CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const WEEKDAYS = ["MO", "TU", "WE", "TH", "FR"];

function parse(rule: string | null) {
  if (!rule) return null;
  const freq = /FREQ=(\w+)/.exec(rule)?.[1] ?? "";
  const days = /BYDAY=([A-Z,]+)/.exec(rule)?.[1].split(",") ?? [];
  return { freq, days };
}

export function ruleFor(key: RepeatKey, date: Date): string | null {
  switch (key) {
    case "daily": return "FREQ=DAILY";
    case "weekly": return `FREQ=WEEKLY;BYDAY=${DAY_CODES[date.getDay()]}`;
    case "weekdays": return `FREQ=WEEKLY;BYDAY=${WEEKDAYS.join(",")}`;
    case "monthly": return "FREQ=MONTHLY";
    default: return null;
  }
}

/** Which sheet chip a stored rule corresponds to, or null for a rule the sheet has no chip for (e.g. 3x a week). */
export function keyFromRule(rule: string | null): RepeatKey | null {
  const r = parse(rule);
  if (!r) return "never";
  if (r.freq === "DAILY") return "daily";
  if (r.freq === "MONTHLY") return "monthly";
  if (r.freq === "WEEKLY") {
    if (r.days.length <= 1) return "weekly";
    if (r.days.length === 5 && WEEKDAYS.every((d) => r.days.includes(d))) return "weekdays";
  }
  return null;
}

/** English label for the form/sheet ("Repeat: Never"). */
export function repeatLabel(rule: string | null): string {
  const k = keyFromRule(rule);
  if (k) return REPEAT_OPTIONS.find((o) => o.key === k)!.label;
  return `${parse(rule)?.days.length ?? 0}x weekly`;
}

/** Indonesian frequency badge for the routine list (Figma: Harian / 3 kali seminggu / Mingguan / Bulanan). */
export function frequencyBadge(rule: string | null): { text: string; tone: Tone } {
  const r = parse(rule);
  if (!r) return { text: "Sekali", tone: "lavender" };
  if (r.freq === "DAILY") return { text: "Harian", tone: "mint" };
  if (r.freq === "MONTHLY") return { text: "Bulanan", tone: "peach" };
  if (r.freq === "WEEKLY") {
    if (r.days.length <= 1) return { text: "Mingguan", tone: "periwinkle" };
    if (keyFromRule(rule) === "weekdays") return { text: "Senin–Jumat", tone: "teal" };
    return { text: `${r.days.length} kali seminggu`, tone: "teal" };
  }
  return { text: "Berulang", tone: "periwinkle" };
}
