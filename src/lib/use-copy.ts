"use client";

import { useState } from "react";

/** Copy-to-clipboard with a short "copied" flag per key. */
export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  async function copy(key: string, text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(null), 1800); } catch { /* clipboard unavailable */ }
  }
  return { copied, copy };
}
