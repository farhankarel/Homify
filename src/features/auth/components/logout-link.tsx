"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LogoutLink() {
  const router = useRouter();
  return (
    <button className="text-[13px] font-semibold underline" onClick={async () => { await createClient().auth.signOut(); router.replace("/welcome"); router.refresh(); }}>
      Log out
    </button>
  );
}
