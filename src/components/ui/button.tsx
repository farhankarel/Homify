import Link from "next/link";
import { cn } from "@/lib/utils/cn";

const variants = {
  primary: "bg-brand text-white shadow-float hover:bg-brand/90",
  tonal: "bg-sunken text-ink hover:bg-sunken/70",
  tint: "bg-tint text-ink hover:bg-tint/70",
  elevated: "bg-card text-ink shadow-card",
  warning: "bg-peach-strong text-white",
} as const;
const sizes = { lg: "h-12 px-6 text-sm font-semibold", md: "px-4 py-2.5 text-[13px] font-bold", sm: "px-3 py-1.5 text-[11px] font-semibold" } as const;

type Props = { variant?: keyof typeof variants; size?: keyof typeof sizes; full?: boolean; href?: string; className?: string; children: React.ReactNode } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">;

export function Button({ variant = "primary", size = "md", full, href, className, children, ...rest }: Props) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-full transition active:scale-[0.98] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
    variants[variant], sizes[size], full && "w-full", className,
  );
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button className={cls} {...rest}>{children}</button>;
}
