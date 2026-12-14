import { Screen } from "@/components/layout/screen";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <Screen tone="alt">
      <FlowTopBar />
      <main className="flex flex-1 flex-col"><LoginForm /></main>
    </Screen>
  );
}
