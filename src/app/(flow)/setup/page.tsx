import Link from "next/link";
import { ChevronRight, Link2, Plus } from "lucide-react";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { LogoPill } from "@/components/shared/logo-pill";
import { LogoutLink } from "@/features/auth/components/logout-link";
import { IconWell } from "@/components/shared/icon-well";

const options = [
  { href: "/setup/join", icon: Link2, title: "Join a household", body: "Someone shared a 6-character code with you" },
  { href: "/setup/create", icon: Plus, title: "Create a household", body: "You're starting out, you'll invite others next" },
];

export default function SetupChoicePage() {
  return (
    <Screen tone="alt">
      <FlowTopBar />
      <div className="px-4 pt-10"><LogoPill /></div>
      <div className="mt-6 px-4 text-center">
        <h2 className="text-xl font-bold tracking-[-0.5px]">You&apos;re almost there</h2>
        <p className="mt-2 text-sm text-ink-2">Join an existing household, or create your own.</p>
      </div>
      <ul className="mt-auto flex flex-col gap-3 px-4">
        {options.map(({ href, icon: Icon, title, body }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-4 rounded-lg bg-card p-4 shadow-card">
              <IconWell tone="mint" size={44}><Icon className="size-5" /></IconWell>
              <span className="flex-1"><span className="block text-[15px] font-bold">{title}</span><span className="block text-xs text-ink-2">{body}</span></span>
              <ChevronRight className="size-5 text-ink-2" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <ScreenFooter><LogoutLink /></ScreenFooter>
    </Screen>
  );
}
