"use client";

import { useState } from "react";
import { BottomSheet, SheetBody, SheetFooter } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";

/** Confirm sheet for hiding a routine (soft delete: completion and star history stay). `onConfirm` resolves true on success. */
export function DeleteActivitySheet({ title, onConfirm, onClose }: { title: string; onConfirm: () => Promise<boolean>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <BottomSheet title="Hapus aktivitas?" onClose={onClose}>
      <SheetBody><p className="text-sm text-ink-2">“{title}” akan dihapus dari rutinitas Anda (semua hari). Riwayat penyelesaian dan bintang tetap tersimpan.</p></SheetBody>
      <SheetFooter>
        <div className="flex gap-3">
          <Button variant="tonal" size="lg" full onClick={onClose}>Batal</Button>
          <Button variant="warning" size="lg" full disabled={busy} onClick={async () => { setBusy(true); const ok = await onConfirm(); setBusy(false); if (ok) onClose(); }}>{busy ? "Menghapus…" : "Hapus"}</Button>
        </div>
      </SheetFooter>
    </BottomSheet>
  );
}
