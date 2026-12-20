import Link from "next/link";
import { roomIcon } from "@/lib/room-icons";
import { IconWell } from "@/components/shared/icon-well";
import { ProgressBar } from "@/components/shared/progress-bar";
import { SectionHeader } from "@/components/shared/section-header";
import type { Room } from "../types";

export function RoomGrid({ rooms }: { rooms: Room[] }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Rumah Anda" aside={`${rooms.length} Ruangan`} />
      <ul className="grid grid-cols-2 gap-3">
        {rooms.map((r) => {
          const Icon = roomIcon(r.category ?? r.name);
          return (
            <li key={r.id}><Link href={`/activity-plan?room=${r.id}`} aria-label={`Lihat aktivitas ${r.name}`} className="flex flex-col gap-2 rounded-lg bg-card p-3.5 shadow-card transition active:scale-[0.98]">
              <div className="flex items-center gap-2">
                <IconWell tone={r.tone}><Icon className="size-[18px]" /></IconWell>
                <div className="min-w-0">
                  <p className="truncate text-[13px] leading-[18px] font-bold">{r.name}</p>
                  <p className="text-[11px] font-semibold text-ink-2">{r.total === 0 ? "Belum ada" : `${r.done}/${r.total} selesai`}</p>
                </div>
              </div>
              <ProgressBar value={r.done} max={r.total} label={`${r.name} progress`} />
            </Link></li>
          );
        })}
      </ul>
    </section>
  );
}
