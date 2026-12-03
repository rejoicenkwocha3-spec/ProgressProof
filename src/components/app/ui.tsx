"use client";
import { useActionState, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export type ActionResult = { ok: true; message?: string; link?: string } | { ok: false; error: string };

export function Notice({ r }: { r: ActionResult | null | undefined }) {
  if (!r) return null;
  return r.ok ? (r.message ? <p role="status" className="border-l-2 border-accent-dark bg-accent-soft/50 px-3 py-2 text-sm">{r.message}</p> : null) : <p role="alert" className="border-l-2 border-[#e5484d] bg-[#e5484d]/10 px-3 py-2 text-sm">{r.error}</p>;
}

export function ActionForm({ action, children, submit, className = "space-y-4" }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>; children: ReactNode; submit: string; className?: string }) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className={className}>
      {children}
      <Notice r={state} />
      <button disabled={pending} className="btn btn-dark !py-3 disabled:opacity-60">{pending ? "Saving…" : submit}</button>
    </form>
  );
}

export function ConfirmButton({ label, confirm, onConfirm, className = "text-sm text-[#c0392b] underline", redirectTo }: { label: string; confirm: string; onConfirm: () => Promise<ActionResult>; className?: string; redirectTo?: string }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();
  return (
    <span>
      <button disabled={pending} className={className} onClick={() => {
        if (!window.confirm(confirm)) return;
        start(async () => { const r = await onConfirm(); if (!r.ok) setErr(r.error); else { setErr(null); redirectTo ? router.push(redirectTo) : router.refresh(); } });
      }}>{pending ? "Working…" : label}</button>
      {err && <span role="alert" className="ml-2 text-xs text-[#e5484d]">{err}</span>}
    </span>
  );
}

export function Card({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`border border-line bg-white ${className}`}>
      {title && <header className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="font-display text-xl">{title}</h2>{action}</header>}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Bar({ actual, planned }: { actual: number; planned?: number }) {
  return (
    <div className="relative h-2.5 rounded-sm bg-mist" role="progressbar" aria-valuenow={Math.round(actual)} aria-valuemin={0} aria-valuemax={100} aria-label="Actual progress">
      <div className="absolute inset-y-0 left-0 rounded-sm bg-indigo" style={{ width: `${Math.min(100, Math.max(0, actual))}%` }} />
      {planned !== undefined && <div className="absolute -top-1 h-4.5 w-0.5 bg-ink" style={{ left: `${Math.min(100, Math.max(0, planned))}%` }} title={`Planned ${Math.round(planned)}%`} />}
    </div>
  );
}

export function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: string; tone?: "bad" | "good" }) {
  return (
    <div className="border border-line bg-white p-5">
      <p className="text-xs uppercase tracking-[0.12em] text-grey">{label}</p>
      <p className={`mt-2 font-display text-4xl tracking-tight ${tone === "bad" ? "text-[#c0392b]" : tone === "good" ? "text-[#2f8f4e]" : ""}`}>{value}</p>
      {sub && <p className="mt-1 text-sm text-charcoal">{sub}</p>}
    </div>
  );
}

export function Gauge({ actual, planned }: { actual: number; planned: number }) {
  const c = Math.PI * 70;
  return (
    <div className="mx-auto w-[220px]" role="img" aria-label={`Actual ${Math.round(actual)} percent, planned ${Math.round(planned)} percent`}>
      <svg viewBox="0 0 180 110"><path d="M20 95a70 70 0 0 1 140 0" fill="none" stroke="#dedede" strokeWidth="14" strokeLinecap="round" /><path d="M20 95a70 70 0 0 1 140 0" fill="none" stroke="#6b57ff" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(c * Math.min(100, actual)) / 100} ${c}`} /><text x="90" y="86" textAnchor="middle" fontSize="34" fill="#292929" fontFamily="var(--font-display)">{Math.round(actual)}%</text></svg>
      <p className="-mt-2 text-center text-sm text-charcoal">Planned: {Math.round(planned)}%</p>
    </div>
  );
}

export function SchemaBanner() {
  return (
    <div role="alert" className="border border-[#b7791f] bg-[#fff7e0] p-5">
      <p className="font-display text-xl">Database setup needed</p>
      <p className="mt-2 text-charcoal">The ProgressProof tables don't exist in this Supabase project yet. Open the Supabase Dashboard → SQL Editor, paste the contents of <code className="bg-white px-1">supabase/migrations/0001_init.sql</code> and run it. Then reload this page.</p>
    </div>
  );
}
