"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function BackButton({ fallback = "/welcome" }: { fallback?: string }) {
  const router = useRouter();
  return (
    <button aria-label="Back" onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      className="inline-flex size-10 items-center justify-center rounded-full hover:bg-sunken">
      <ArrowLeft className="size-6" aria-hidden />
    </button>
  );
}
