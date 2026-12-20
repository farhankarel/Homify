/** Scriptable (iOS) script for the Homify widget. `__URL__` and `__TOKEN__` are filled in by the settings sheet. */
export const WIDGET_SCRIPT = `// Homify widget — Scriptable. Small / Medium / Large.
const API = "__URL__";
const TOKEN = "__TOKEN__";
const HOME = "__HOME__";

async function load() {
  const r = new Request(API);
  r.headers = { Authorization: "Bearer " + TOKEN };
  return await r.loadJSON();
}
let d = null, failed = false;
try { d = await load(); if (d.error) { failed = true; d = null; } } catch (e) { failed = true; }

const ink = new Color("#1B2236"), sub = new Color("#667085"), green = new Color("#1F7A4D"), card = Color.dynamic(new Color("#F3F5FA"), new Color("#1C1C1E"));
const w = new ListWidget();
w.backgroundColor = card;
w.url = HOME;
w.setPadding(12, 14, 12, 14);

function line(parent, text, size, color, bold) {
  const t = parent.addText(text);
  t.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size);
  t.textColor = color; t.lineLimit = 1;
  return t;
}

if (!d) {
  line(w, "Homify", 15, green, true);
  w.addSpacer(6);
  line(w, failed ? "Tidak bisa memuat. Cek token atau koneksi." : "Memuat…", 12, sub, false);
} else {
  const fam = config.widgetFamily || "medium";
  const max = fam === "small" ? 3 : fam === "large" ? 9 : 4;
  const head = w.addStack(); head.centerAlignContent();
  line(head, "Hari ini", 13, sub, true);
  head.addSpacer();
  line(head, d.stars + "/" + d.goal + " ★", 13, new Color("#E8833A"), true);
  w.addSpacer(2);
  line(w, d.done + "/" + d.total + " selesai", 11, sub, false);
  w.addSpacer(6);
  const open = d.tasks.filter(t => !t.done), done = d.tasks.filter(t => t.done);
  const list = open.concat(done).slice(0, max);
  if (list.length === 0) line(w, "Tidak ada aktivitas hari ini 🎉", 12, sub, false);
  for (const t of list) {
    const row = w.addStack(); row.centerAlignContent(); row.spacing = 6;
    line(row, t.done ? "✓" : "○", 12, t.done ? green : sub, true);
    const title = row.addText(t.title);
    title.font = Font.mediumSystemFont(12); title.textColor = t.done ? sub : ink; title.lineLimit = 1;
    if (t.done) title.font = Font.systemFont(12);
    row.addSpacer();
    if (t.time && fam !== "small") line(row, t.time, 11, sub, false);
    w.addSpacer(3);
  }
  const more = d.total - list.length;
  if (more > 0) line(w, "+" + more + " lagi", 10, sub, false);
}
w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
`;
