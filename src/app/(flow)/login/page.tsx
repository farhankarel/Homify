import Link from "next/link";
import { Screen } from "@/components/layout/screen";
import { FlowTopBar } from "@/components/layout/flow-top-bar";
import { LogoPill } from "@/components/shared/logo-pill";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <Screen tone="alt">
      <FlowTopBar />
      <div className="px-4 pt-6"><LogoPill /></div>
      <main className="mt-6 px-4"><LoginForm /></main>
      <p className="mt-auto pb-6 text-center text-[13px]">Don&apos;t have an account? <Link href="/login" className="font-bold text-brand">Sign Up</Link></p>
    </Screen>
  );
}
