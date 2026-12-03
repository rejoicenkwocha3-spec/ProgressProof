"use client";
import { useState, useTransition } from "react";
import { requestPlan } from "@/app/app/actions";

export function PlanButton({ plan, label, defaultEmail, highlight }: { plan: string; label: string; defaultEmail: string; highlight?: boolean }) {
  const [email, setEmail] = useState(defaultEmail);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  function go() {
    start(async () => {
      const r = await requestPlan(plan, email);
      if (!r.ok) return setErr(r.error);
      setErr(null);
      window.open(r.link, "_blank", "noopener,noreferrer");
    });
  }
  if (!open) return <button onClick={() => setOpen(true)} className={`btn mt-6 w-full justify-center ${highlight ? "btn-accent" : "btn-dark"}`}>{label}</button>;
  return (
    <div className="mt-6 space-y-3">
      <label className="label" htmlFor={`pe-${plan}`}>Email you'll use at checkout</label>
      <input id={`pe-${plan}`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field text-ink" />
      {err && <p role="alert" className="text-sm text-[#e5484d]">{err}</p>}
      <button disabled={pending} onClick={go} className={`btn w-full justify-center disabled:opacity-60 ${highlight ? "btn-accent" : "btn-dark"}`}>{pending ? "Opening…" : "Continue to secure checkout"}</button>
      <p className="text-xs opacity-70">Opens Selar in a new tab. Your plan is activated once we confirm the payment.</p>
    </div>
  );
}
