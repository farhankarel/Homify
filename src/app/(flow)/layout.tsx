import { OnboardingProvider } from "@/features/onboarding/context";

// Fixed to the 430px Figma column (no desktop layout).
export default function FlowLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-canvas shadow-soft">
      <OnboardingProvider>{children}</OnboardingProvider>
    </div>
  );
}
