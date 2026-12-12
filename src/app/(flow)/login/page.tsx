import { Screen } from "@/components/layout/screen";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { LogoPill } from "@/components/shared/logo-pill";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <Screen tone="alt">
      <FlowTopBar />
      <div className="px-4 pt-6"><LogoPill /></div>
      <main className="mt-6 px-4 pb-8"><LoginForm /></main>
    </Screen>
  );
}
