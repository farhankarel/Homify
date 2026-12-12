import { Suspense } from "react";
import { JoinHouseholdForm } from "@/features/onboarding/components/join-household-form";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen } from "@/components/layout/screen";
import { LogoPill } from "@/components/shared/logo-pill";

export default function JoinPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  return (
    <Screen>
      <FlowTopBar title="Join a household" green />
      <div className="px-4 pt-6"><LogoPill /></div>
      <Suspense><Form searchParams={searchParams} /></Suspense>
    </Screen>
  );
}

// ?code= comes from the invitation link (Family → Invite Member).
async function Form({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  return <JoinHouseholdForm initialCode={code?.slice(0, 12) ?? ""} />;
}
