import { Suspense } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-canvas pb-24 shadow-soft">
      {children}
      {/* usePathname() inside is runtime data: needs a Suspense boundary on dynamic routes like /family/[id] */}
      <Suspense><BottomNav /></Suspense>
    </div>
  );
}
