import Link from "next/link";
import { Plus } from "lucide-react";

export function Fab({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label}
      className="fixed right-4 bottom-20 z-30 inline-flex h-12 items-center rounded-full bg-brand px-5 text-white shadow-fab transition active:scale-95 lg:right-8 lg:bottom-8">
      <Plus className="size-5" aria-hidden />
    </Link>
  );
}
