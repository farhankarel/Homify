import Link from "next/link";
import { Bell, Home, MapPin, User } from "lucide-react";

/** Brand header (Figma 5.1): logo + location left, bell + profile right. Hidden on desktop (side-nav carries the brand). */
export function BrandHeader({ location }: { location: string }) {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur">
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-9 items-center justify-center rounded-md bg-lavender text-on-lavender"><Home className="size-5" aria-hidden /></span>
          <div>
            <p className="text-[17px] leading-[22px] font-extrabold tracking-[-0.425px]">Homify</p>
            <p className="flex items-center gap-1 text-[11px] leading-3 font-medium text-brand"><MapPin className="size-3" aria-hidden />{location}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button aria-label="Notifications" className="inline-flex size-10 items-center justify-center rounded-full bg-card shadow-card"><Bell className="size-5" aria-hidden /></button>
          <Link href="/family" aria-label="Family profile" className="inline-flex size-10 items-center justify-center rounded-full bg-lavender text-on-lavender"><User className="size-5" aria-hidden /></Link>
        </div>
      </div>
    </header>
  );
}
