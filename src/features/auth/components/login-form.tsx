"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoPill } from "@/components/shared/logo-pill";
import { TextField } from "@/components/ui/text-field";
import { createClient } from "@/lib/supabase/client";
import { safeNext } from "@/lib/safe-next";

const Google = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
  </svg>
);
const Apple = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
    <path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
  </svg>
);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function friendly(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Incorrect email or password";
  if (m.includes("not confirmed")) return "Please confirm your email first — check your inbox";
  if (m.includes("rate limit")) return "Too many attempts. Please wait a moment and try again";
  return message;
}

function nextQuery() {
  const back = safeNext(new URLSearchParams(window.location.search).get("next"));
  return back ? `?next=${encodeURIComponent(back)}` : "";
}

/** Supabase Auth (email + password). Google/Apple/guest are shown per Figma but not enabled on the project yet. */
export function LoginForm({ initialMode = "signin" }: { initialMode?: "signin" | "signup" }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<{ name?: string; id?: string; pw?: string }>({});
  const [msg, setMsg] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function enter() {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    const { count } = await supabase.from("household_members").select("id", { count: "exact", head: true }).eq("user_id", data.user?.id ?? "");
    const back = safeNext(new URLSearchParams(window.location.search).get("next")); // set when a shared link sent the user here
    router.replace(count ? (back ?? "/home") : "/setup");
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof err = {};
    if (mode === "signup" && !name.trim()) next.name = "Enter your name";
    if (!id.trim()) next.id = "Enter your email address";
    else if (!EMAIL.test(id.trim())) next.id = "Enter a valid email address (phone sign-in isn't available yet)";
    if (pw.length < 6) next.pw = "Password must be at least 6 characters";
    setErr(next); setMsg(null);
    if (next.name || next.id || next.pw) return;

    setBusy(true);
    const supabase = createClient();
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email: id.trim(), password: pw });
      if (error) { setMsg({ kind: "error", text: friendly(error.message) }); setBusy(false); return; }
      await enter();
    } else {
      const { data, error } = await supabase.auth.signUp({ email: id.trim(), password: pw, options: { data: { name: name.trim().slice(0, 60) }, emailRedirectTo: `${window.location.origin}/auth/callback${nextQuery()}` } });
      if (error) setMsg({ kind: "error", text: friendly(error.message) });
      else if (data.user && data.user.identities?.length === 0) setMsg({ kind: "error", text: "An account with this email already exists. Try signing in." });
      else if (data.session) await enter();
      else setMsg({ kind: "info", text: "Account created. Check your email to confirm it, then sign in." });
    }
    setBusy(false);
  }

  const unavailable = (what: string) => setMsg({ kind: "error", text: `${what} isn't available yet. Please use email and password.` });
  const signup = mode === "signup";

  const field = "[&_input]:h-12 [&_input]:py-0";

  return (
    <div className="flex flex-1 flex-col px-4 pb-8">
      <div className="pt-6 text-center"><LogoPill /></div>
      {signup ? (
        <div className="mt-24 text-center">
          <h2 className="text-2xl leading-8 font-bold tracking-[-0.6px]">Create your account</h2>
          <p className="mx-auto mt-2 max-w-[300px] text-sm leading-5 text-ink-3">Join Homify to organize your home, meals, and family routines.</p>
        </div>
      ) : <div className="h-32" />}

      <form onSubmit={submit} noValidate className={`${signup ? "mt-6" : "mt-0"} flex flex-col gap-4 rounded-xl bg-card p-5 shadow-soft`}>
        {signup && <TextField bare className={field} aria-label="Name" icon={<User className="size-5" />} placeholder="Enter your name" autoComplete="name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} error={err.name} />}
        <TextField bare className={field} aria-label="Email or Phone Number" type="email" inputMode="email" icon={<Mail className="size-5" />} placeholder="Email or Phone Number" autoComplete="username" value={id} onChange={(e) => setId(e.target.value)} error={err.id} />
        <div className="flex flex-col gap-2">
          <TextField bare className={field} aria-label="Password" type={show ? "text" : "password"} icon={<Lock className="size-5" />} placeholder={signup ? "Create a password" : "Enter your password"} autoComplete={signup ? "new-password" : "current-password"} value={pw} onChange={(e) => setPw(e.target.value)} error={err.pw}
            trailing={<button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="inline-flex size-8 items-center justify-center rounded-full text-ink-3">{show ? <Eye className="size-5" /> : <EyeOff className="size-5" />}</button>} />
          {!signup && <button type="button" onClick={async () => {
            if (!EMAIL.test(id.trim())) { setErr({ id: "Enter your email above first" }); return; }
            const { error } = await createClient().auth.resetPasswordForEmail(id.trim(), { redirectTo: `${window.location.origin}/auth/callback` });
            setMsg(error ? { kind: "error", text: friendly(error.message) } : { kind: "info", text: "If that email has an account, a reset link is on its way." });
          }} className="self-end text-[13px] font-semibold text-brand">Forgot Password?</button>}
        </div>
        <Button type="submit" size="lg" full disabled={busy} className="h-12">{busy ? "Please wait…" : signup ? "Sign Up" : "Sign In"}</Button>
        {msg && <p role={msg.kind === "error" ? "alert" : "status"} className={`text-center text-xs font-semibold ${msg.kind === "error" ? "text-danger" : "text-brand"}`}>{msg.text}</p>}
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-ink-2"><span className="h-px flex-1 bg-outline/50" />or continue with<span className="h-px flex-1 bg-outline/50" /></div>
      <div className="grid grid-cols-2 gap-3">
        {[["Google", <Google key="g" />], ["Apple", <Apple key="a" />]].map(([n, i]) => (
          <button key={n as string} onClick={() => unavailable(`${n} sign-in`)} className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full bg-card text-[13px] font-bold shadow-card">{i}{n}</button>
        ))}
      </div>
      {!signup && <Button variant="elevated" size="lg" full onClick={() => unavailable("Guest mode")} className="mt-4 h-12 font-semibold">Continue as Guest</Button>}

      <p className="mt-auto pt-10 text-center text-[13px]">
        {signup ? "Already have an account? " : "Don't have an account? "}
        <button type="button" onClick={() => { setMode(signup ? "signin" : "signup"); setMsg(null); setErr({}); }} className="font-bold text-brand">{signup ? "Sign In" : "Sign Up"}</button>
      </p>
    </div>
  );
}
