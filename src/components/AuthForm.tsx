"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "forgot" | "reset";
const TITLES: Record<Mode, [string, string]> = {
  login: ["Welcome back", "Log in to your ProgressProof workspace."],
  signup: ["Create your account", "Start free on one project. No card needed."],
  forgot: ["Reset your password", "We'll email you a link to choose a new one."],
  reset: ["Choose a new password", "Use at least 8 characters."],
};

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || location.origin).replace(/\/$/, "");

function friendly(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Check them and try again.";
  if (m.includes("not confirmed")) return "NOT_CONFIRMED";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a few minutes and try again.";
  if (m.includes("already registered") || m.includes("already been registered")) return "An account with this email already exists. Try logging in.";
  if (m.includes("password") && m.includes("characters")) return "Password must be at least 8 characters.";
  if (m.includes("fetch") || m.includes("network")) return "We couldn't reach the server. Check your connection and try again.";
  return msg;
}

function Inner({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const plan = params.get("plan");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error") === "config" ? "The backend isn't configured yet." : params.get("error") === "callback" ? "That link is invalid or has expired. Request a new one." : null);
  const [info, setInfo] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [title, sub] = TITLES[mode];

  async function resend(email: string) {
    setBusy(true); setError(null);
    const { error } = await createClient().auth.resend({ type: "signup", email, options: { emailRedirectTo: `${siteUrl()}/auth/callback?next=/app` } });
    setBusy(false);
    error ? setError(friendly(error.message)) : setInfo("Confirmation email sent. Check your inbox (and spam).");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null); setInfo(null);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("password") ?? "");
    const supabase = createClient();
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          const fm = friendly(error.message);
          if (fm === "NOT_CONFIRMED") { setPendingEmail(email); setError("Please confirm your email before logging in. We sent you a link when you signed up."); }
          else setError(fm);
          return;
        }
        router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/app");
        router.refresh();
      } else if (mode === "signup") {
        if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
        // Preferred path: server creates a pre-confirmed account, then we sign in (no email needed).
        const pre = await fetch("/api/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, name: String(f.get("name") ?? ""), company: String(f.get("company") ?? ""), plan: plan ?? "free" }) }).catch(() => null);
        if (pre && pre.ok) {
          const si = await supabase.auth.signInWithPassword({ email, password });
          if (si.error) { setError(friendly(si.error.message)); return; }
          router.replace(plan && plan !== "free" ? "/app/billing" : "/app"); router.refresh(); return;
        }
        if (pre && pre.status !== 501) { const j = await pre.json().catch(() => ({})); setError(j.error ?? "Couldn't create the account."); return; }
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: String(f.get("name") ?? "").trim(), company: String(f.get("company") ?? "").trim(), plan_interest: plan ?? "free" }, emailRedirectTo: `${siteUrl()}/auth/callback?next=/app` },
        });
        if (error) { setError(friendly(error.message)); return; }
        if (data.user && data.user.identities && data.user.identities.length === 0) { setError("An account with this email already exists. Try logging in, or reset your password."); return; }
        if (data.session) { router.replace(plan && plan !== "free" ? "/app/billing" : "/app"); router.refresh(); }
        else { setPendingEmail(email); setInfo("Account created. We've sent a confirmation link to " + email + ". Click it to activate your account, then log in."); }
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
        if (error) { setError(friendly(error.message)); return; }
        setInfo("If an account exists for that email, a reset link is on its way.");
      } else {
        if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
        if (password !== String(f.get("confirm") ?? "")) { setError("The two passwords don't match."); return; }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) { setError(friendly(error.message)); return; }
        router.replace("/app"); router.refresh();
      }
    } catch (err) {
      setError(friendly(err instanceof Error ? err.message : "Something went wrong."));
    } finally { setBusy(false); }
  }

  const done = mode === "signup" && pendingEmail && info;
  return (
    <div>
      <h1 className="h-lg">{title}</h1>
      <p className="mt-3 text-charcoal">{sub}</p>
      {plan && plan !== "free" && mode === "signup" && <p className="mt-4 border-l-2 border-accent-dark bg-accent-soft/50 px-4 py-2 text-sm">You're signing up for the <strong className="capitalize">{plan}</strong> plan. You'll complete payment from Billing after logging in.</p>}
      {done ? (
        <div role="status" className="mt-8 space-y-4 border border-line bg-white p-6">
          <p className="font-display text-xl">Check your inbox</p><p className="text-charcoal">{info}</p>
          <button onClick={() => resend(pendingEmail!)} disabled={busy} className="text-sm underline disabled:opacity-60">Resend confirmation email</button>
          <p className="text-sm"><Link href="/login" className="underline">Go to log in</Link></p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          {mode === "signup" && (<>
            <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" className="field" /></div>
            <div><label className="label" htmlFor="company">Company</label><input id="company" name="company" autoComplete="organization" className="field" /></div>
          </>)}
          {mode !== "reset" && <div><label className="label" htmlFor="email">Work email</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>}
          {mode !== "forgot" && (
            <div>
              <div className="flex items-baseline justify-between"><label className="label" htmlFor="password">{mode === "reset" ? "New password" : "Password"}</label>{mode === "login" && <Link href="/forgot-password" className="text-sm underline">Forgot password?</Link>}</div>
              <input id="password" name="password" type="password" required minLength={mode === "login" ? undefined : 8} autoComplete={mode === "login" ? "current-password" : "new-password"} className="field" />
            </div>
          )}
          {mode === "reset" && <div><label className="label" htmlFor="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="field" /></div>}
          {error && error !== "NOT_CONFIRMED" && <p role="alert" className="border-l-2 border-[#e5484d] bg-[#e5484d]/10 px-4 py-3 text-sm">{error}</p>}
          {info && <p role="status" className="border-l-2 border-accent-dark bg-accent-soft/50 px-4 py-3 text-sm">{info}</p>}
          {pendingEmail && mode === "login" && <button type="button" onClick={() => resend(pendingEmail)} disabled={busy} className="text-sm underline">Resend confirmation email</button>}
          <button disabled={busy} className="btn btn-dark w-full justify-center disabled:opacity-60">{busy ? "Please wait…" : mode === "login" ? "Log in" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Update password"}</button>
        </form>
      )}
      <p className="mt-8 text-sm text-charcoal">
        {mode === "login" && <>New to ProgressProof? <Link href="/signup" className="underline">Create an account</Link></>}
        {mode === "signup" && <>Already have an account? <Link href="/login" className="underline">Sign in</Link></>}
        {(mode === "forgot" || mode === "reset") && <Link href="/login" className="underline">Back to log in</Link>}
      </p>
    </div>
  );
}

export function AuthForm({ mode }: { mode: Mode }) { return <Suspense><Inner mode={mode} /></Suspense>; }
