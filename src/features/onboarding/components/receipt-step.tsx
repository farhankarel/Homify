"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Camera, CircleAlert, CircleCheck, FileText, Image as ImageIcon, Sparkles } from "lucide-react";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen, ScreenFooter } from "@/components/layout/screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { DEMO_RECEIPT_ITEMS } from "../data";
import { useOnboarding } from "../context";

type Kind = "camera" | "image" | "pdf";
const opts: { kind: Kind; label: string; icon: typeof Camera; accept: string; capture?: "environment" }[] = [
  { kind: "camera", label: "Take Photo", icon: Camera, accept: "image/*", capture: "environment" },
  { kind: "image", label: "Upload Image", icon: ImageIcon, accept: "image/*" },
  { kind: "pdf", label: "Upload PDF", icon: FileText, accept: "application/pdf" },
];
const size = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/**
 * The file is really selected and previewed, but extraction is a DEMO: OCR is not connected (PRD: later enhancement),
 * so the review step receives sample items.
 */
export function ReceiptStep() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const [kind, setKind] = useState<Kind>("image");
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const inputs = useRef<Record<Kind, HTMLInputElement | null>>({ camera: null, image: null, pdf: null });

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function pick(k: Kind, f?: File) {
    if (!f) return;
    setKind(k); setFile(f);
    setUrl((old) => { if (old) URL.revokeObjectURL(old); return f.type.startsWith("image/") ? URL.createObjectURL(f) : null; });
  }
  function review() {
    update({ inventory: { ...state.inventory, mode: "receipt", receipt: DEMO_RECEIPT_ITEMS } });
    router.push("/onboarding/inventory/review");
  }

  return (
    <Screen>
      <FlowTopBar title="Upload Receipt" green />
      <main className="flex flex-col gap-4 px-4 pt-4">
        <div className="grid grid-cols-3 gap-3">
          {opts.map(({ kind: k, label, icon: Icon, accept, capture }) => (
            <div key={k}>
              <input ref={(el) => { inputs.current[k] = el; }} type="file" hidden accept={accept} capture={capture} onChange={(e) => pick(k, e.target.files?.[0])} />
              <button onClick={() => inputs.current[k]?.click()} aria-pressed={kind === k && !!file}
                className={cn("flex h-[88px] w-full flex-col items-center justify-center gap-2 rounded-lg border-2 bg-card px-1 text-center text-xs font-semibold shadow-card", kind === k && file ? "border-brand" : "border-transparent")}>
                <span className={cn("inline-flex size-9 items-center justify-center rounded-full", kind === k && file ? "bg-brand text-white" : "bg-periwinkle")}><Icon className="size-4" aria-hidden /></span>{label}
              </button>
            </div>
          ))}
        </div>

        {file ? (
          <section className="rounded-lg bg-card p-3 shadow-card">
            <div className="flex items-center gap-2">
              <CircleCheck className="size-6 fill-brand text-white" aria-hidden />
              <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-bold">{file.name}</p><p className="text-[11px] font-semibold text-brand">Uploaded • 100%</p></div>
              <span className="rounded-full bg-sunken px-2 py-0.5 text-[10px] font-bold text-ink-2">{size(file.size)}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-brand" />
            <div className="mt-3 flex h-56 items-center justify-center overflow-hidden rounded-md bg-sunken">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {url ? <img src={url} alt="Selected receipt" className="size-full object-cover" /> : <FileText className="size-10 text-ink-3" aria-label="PDF selected" />}
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-md bg-periwinkle p-3">
              <span className="inline-flex size-9 items-center justify-center rounded-md bg-white"><Sparkles className="size-4 text-brand" aria-hidden /></span>
              <p className="text-[11px] text-ink-2"><b className="block text-xs text-ink">Scanning items &amp; Indonesian prices…</b>Demo only: receipt recognition isn&apos;t connected yet, sample items will be shown.</p>
            </div>
          </section>
        ) : (
          <p className="rounded-lg bg-card p-6 text-center text-xs text-ink-2 shadow-card">Choose a photo, image or PDF of your shopping receipt.</p>
        )}

        <p className="flex items-start gap-2 rounded-md bg-peach/60 p-3 text-xs text-on-peach"><CircleAlert className="mt-0.5 size-4 shrink-0 text-peach-strong" aria-hidden />Receipt blurry or unreadable? Partial extraction is supported, or you can add items manually.</p>
      </main>
      <ScreenFooter>
        <Button size="lg" full disabled={!file} onClick={review}>Review Extracted Items <ArrowRight className="size-5" aria-hidden /></Button>
        <Link href="/onboarding/inventory/manual" className="text-[13px] font-bold">Enter Manually Instead</Link>
      </ScreenFooter>
    </Screen>
  );
}
