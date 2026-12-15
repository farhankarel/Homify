"use client";

import { useEffect } from "react";

type Item = { id: string; sourceUrl: string | null; cover: string | null; thumbnail: string | null };
const MISS = (id: string) => `homify:thumb-miss:${id}`;
const DAY = 24 * 60 * 60 * 1000;

/**
 * Items saved without a picture get one from their link: the server downloads the link's thumbnail, keeps its own copy
 * (social CDN URLs expire) and returns the stored URL. Owner/adults only (they are the ones who can write it).
 * A miss is remembered for a day so links with no usable image aren't retried on every visit.
 */
export function useThumbnailBackfill(items: Item[], enabled: boolean, onFound: (id: string, url: string) => void) {
  const key = items.filter((i) => i.sourceUrl && !i.cover && !i.thumbnail).map((i) => i.id).join(",");
  useEffect(() => {
    if (!enabled || !key) return;
    let cancelled = false;
    (async () => {
      for (const id of key.split(",").slice(0, 8)) {
        if (cancelled) return;
        const missed = Number(localStorage.getItem(MISS(id)) ?? 0);
        if (missed && Date.now() - missed < DAY) continue;
        try {
          const res = await fetch("/api/library-thumbnail", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
          const j = (await res.json()) as { url: string | null };
          if (cancelled) return;
          if (j.url) onFound(id, j.url); else localStorage.setItem(MISS(id), String(Date.now()));
        } catch { /* offline: try again next visit */ }
      }
    })();
    return () => { cancelled = true; };
  }, [key, enabled, onFound]);
}
