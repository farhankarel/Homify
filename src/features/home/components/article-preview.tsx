import Link from "next/link";
import { SectionHeader } from "@/components/shared/section-header";
import { Badge } from "@/components/shared/badge";
import { BookOpen } from "lucide-react";
import { EmptyCard } from "./empty-card";
import type { Article } from "../types";

export function ArticlePreview({ articles }: { articles: Article[] }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Ideas for Your Home & Family" aside="Explore Library" href="/articles" asideClassName="text-on-lavender" />
      {articles.length === 0 ? (
        <EmptyCard icon={<BookOpen className="size-8" />} title="Belum ada ide tersimpan" body="Simpan artikel atau link inspirasi ke Library, lalu kaitkan ke aktivitas rumah Anda." cta="Buka Library" href="/articles" />
      ) : (
      <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
        {articles.map((a) => (
          <li key={a.id} className="w-52 shrink-0 overflow-hidden rounded-lg bg-card shadow-soft"><Link href={`/articles/${a.id}`} className="block">
            <div className="h-24 bg-gradient-to-br from-tint to-periwinkle" aria-hidden />
            <div className="flex flex-col gap-1.5 p-3">
              <div className="flex items-center justify-between">
                <Badge tone={a.tagTone === "brand" ? "brand" : a.tagTone}>{a.tag}</Badge>
                {a.minutes && <span className="text-[10px] font-bold text-ink-3">{a.minutes} min read</span>}
              </div>
              <p className="text-[13px] leading-[18px] font-bold">{a.title}</p>
            </div>
          </Link></li>
        ))}
      </ul>
      )}
    </section>
  );
}
