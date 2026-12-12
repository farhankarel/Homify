import { CreateHouseholdForm } from "@/features/onboarding/components/create-household-form";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { Screen } from "@/components/layout/screen";
import { LogoPill } from "@/components/shared/logo-pill";

export default function CreatePage() {
  return (
    <Screen>
      <FlowTopBar title="Create a household" green />
      <div className="px-4 pt-6"><LogoPill /></div>
      <CreateHouseholdForm />
    </Screen>
  );
}
