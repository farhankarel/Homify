"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, ChevronDown, Pencil, Plus, Smile, Trash2 } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { TOTAL_STEPS, useOnboarding, type Child } from "../context";

const blank = (id: string): Child => ({ id, name: "", dob: "", age: null, gender: "", school: "", schedule: "" });
const ageFrom = (iso: string) => {
  if (!iso) return null;
  const d = new Date(iso); const n = new Date();
  let a = n.getFullYear() - d.getFullYear();
  if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--;
  return a >= 0 ? a : null;
};
const field = "w-full rounded-md bg-canvas px-3.5 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand";
const GENDERS = ["Girl", "Boy", "Prefer not to say"];
const SCHOOLS = ["Not in school", "Daycare", "Kindergarten", "Elementary", "Middle School", "High School"];

export function KidsStep() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const seq = useRef(state.kids.length || 1); // ids come from a counter, not random values (prerender-safe)
  const nextId = () => `child-${seq.current++}`;
  const [kids, setKids] = useState<Child[]>(() => (state.kids.length ? state.kids : [blank("child-0")]));
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const nameRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const patch = (id: string, p: Partial<Child>) => setKids((k) => k.map((c) => (c.id === id ? { ...c, ...p } : c)));
  const setCount = (n: number) => setKids((k) => (n > k.length ? [...k, ...Array.from({ length: n - k.length }, () => blank(nextId()))] : k.slice(0, n)));
  const finish = (save: boolean) => { update({ kids: save ? kids.filter((c) => c.name.trim()) : [] }); router.push("/onboarding/areas"); };

  return (
    <Screen>
      <FlowTopBar step={2} total={TOTAL_STEPS} />
      <main className="px-4 pt-6">
        <h2 className="text-xl font-bold tracking-[-0.5px]">Do you have kids?</h2>
        <p className="mt-1 text-[13px] text-ink-2">We&apos;ll help you organize activities and routines based on your child&apos;s age.</p>
        <p className="mt-5 mb-2 text-xs font-bold">How many children do you have?</p>
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((n) => {
            const on = n === 4 ? kids.length >= 4 : kids.length === n;
            return <button key={n} aria-pressed={on} onClick={() => setCount(n)} className={cn("h-10 rounded-full text-[13px] font-bold shadow-card", on ? "bg-brand text-white" : "bg-card")}>{n === 4 ? "4+" : n}</button>;
          })}
        </div>

        <ul className="mt-4 flex flex-col gap-4">
          {kids.map((c, i) => (
            <li key={c.id} className="rounded-lg bg-card p-4 shadow-card">
              <div className="mb-3 flex items-center justify-between">
                <p className="flex items-center gap-2 text-[15px] font-bold"><span className="inline-flex size-7 items-center justify-center rounded-full bg-lavender text-on-lavender"><Smile className="size-4" aria-hidden /></span>Child {i + 1}</p>
                <span className="flex gap-3">
                  <button aria-label={`Edit child ${i + 1}`} onClick={() => nameRefs.current[c.id]?.focus()}><Pencil className="size-4" /></button>
                  <button aria-label={`Remove child ${i + 1}`} onClick={() => setKids((k) => k.filter((x) => x.id !== c.id))}><Trash2 className="size-4" /></button>
                </span>
              </div>
              <label className="text-[11px] font-semibold text-ink-2">Name
                <input ref={(el) => { nameRefs.current[c.id] = el; }} className={cn(field, "mt-1")} value={c.name} placeholder="Child's name" onChange={(e) => patch(c.id, { name: e.target.value })} />
              </label>
              <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-ink-2"><span>Date of Birth</span>{c.age !== null && <span className="rounded-full bg-lavender px-2 py-0.5 text-[10px] font-bold text-on-lavender">{c.age} years old</span>}</div>
              <div className="relative mt-1">
                <input type="date" aria-label={`Child ${i + 1} date of birth`} className={field} value={c.dob} onChange={(e) => patch(c.id, { dob: e.target.value, age: ageFrom(e.target.value) })} />
                <Calendar className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 bg-canvas" aria-hidden />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="text-[11px] font-semibold text-ink-2">Gender (Optional)
                  <select className={cn(field, "mt-1")} value={c.gender} onChange={(e) => patch(c.id, { gender: e.target.value })}><option value="">Select</option>{GENDERS.map((g) => <option key={g}>{g}</option>)}</select>
                </label>
                <label className="text-[11px] font-semibold text-ink-2">School Status
                  <select className={cn(field, "mt-1")} value={c.school} onChange={(e) => patch(c.id, { school: e.target.value })}><option value="">Select</option>{SCHOOLS.map((g) => <option key={g}>{g}</option>)}</select>
                </label>
              </div>
              <button aria-expanded={!!open[c.id]} onClick={() => setOpen((o) => ({ ...o, [c.id]: !o[c.id] }))} className="mt-3 flex w-full items-center justify-between border-t border-sunken pt-3 text-xs font-semibold">
                School Schedule &amp; Extracurriculars (Optional)<ChevronDown className={cn("size-4 transition", open[c.id] && "rotate-180")} aria-hidden />
              </button>
              {open[c.id] && <textarea aria-label="School schedule" rows={2} className={cn(field, "mt-2")} value={c.schedule} placeholder="e.g. School 07:00–13:00, swimming on Saturday" onChange={(e) => patch(c.id, { schedule: e.target.value })} />}
            </li>
          ))}
        </ul>
        <button onClick={() => setKids((k) => [...k, blank(nextId())])} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-outline text-[13px] font-bold text-brand"><Plus className="size-4" aria-hidden />Add Another Child</button>
      </main>
      <ScreenFooter>
        <Button size="lg" full onClick={() => finish(true)}>Next</Button>
        <button onClick={() => finish(false)} className="text-[13px] font-bold">Skip for now</button>
      </ScreenFooter>
    </Screen>
  );
}
