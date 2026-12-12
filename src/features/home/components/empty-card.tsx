import { Button } from "@/components/ui/button";

export function EmptyCard({ icon, title, body, cta, href }: { icon: React.ReactNode; title: string; body: string; cta: string; href: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg bg-card p-5 text-center shadow-card">
      <span aria-hidden className="text-ink-3">{icon}</span>
      <div>
        <p className="text-[15px] font-bold">{title}</p>
        <p className="mt-1 text-xs text-ink-2">{body}</p>
      </div>
      <Button href={href} variant="tonal">{cta}</Button>
    </div>
  );
}
