import { JoinHouseholdForm } from "@/features/onboarding/components/join-household-form";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen } from "@/components/layout/screen";
import { LogoPill } from "@/components/shared/logo-pill";

export default function JoinPage() {
  return (
    <Screen>
      <FlowTopBar title="Join a household" green />
      <div className="px-4 pt-6"><LogoPill /></div>
      <JoinHouseholdForm />
    </Screen>
  );
}
