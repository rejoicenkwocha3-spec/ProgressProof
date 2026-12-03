"use client";
import { useState } from "react";

type Kind = "demo" | "contact" | "newsletter";

export function LeadForm({ kind, compact = false, dark = false }: { kind: Kind; compact?: boolean; dark?: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending"); setMsg("");
    const f = new FormData(e.currentTarget);
    const body = Object.fromEntries(f.entries());
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, kind, source: location.pathname }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Something went wrong.");
      setState("done");
    } catch (err) { setState("error"); setMsg(err instanceof Error ? err.message : "Something went wrong."); }
  }

  if (state === "done") {
    return <div role="status" className={`rounded-md border p-5 ${dark ? "border-white/30" : "border-line bg-white"}`}><p className="font-display text-xl">Thank you, we've got it.</p><p className="mt-1 opacity-80">{kind === "newsletter" ? "You're on the list for product and research updates." : "A member of the team will reply within one business day."}</p></div>;
  }
  const inp = dark ? "field field-dark" : "field";
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {kind === "newsletter" ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor={`nl-${dark}`}>Work email</label>
          <input id={`nl-${dark}`} name="email" type="email" required placeholder="Work email" className={`${inp} flex-1`} />
          <button disabled={state === "sending"} className="btn btn-accent justify-center disabled:opacity-60">{state === "sending" ? "Sending…" : "Subscribe"}</button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="f-name">Full name</label><input id="f-name" name="name" required className={inp} autoComplete="name" /></div>
            <div><label className="label" htmlFor="f-email">Work email</label><input id="f-email" name="email" type="email" required className={inp} autoComplete="email" /></div>
            <div><label className="label" htmlFor="f-co">Company</label><input id="f-co" name="company" required className={inp} autoComplete="organization" /></div>
            <div><label className="label" htmlFor="f-role">Role</label><input id="f-role" name="role" className={inp} autoComplete="organization-title" /></div>
          </div>
          {!compact && <div><label className="label" htmlFor="f-msg">{kind === "demo" ? "What would you like to see?" : "How can we help?"}</label><textarea id="f-msg" name="message" rows={4} className={inp} /></div>}
          <button disabled={state === "sending"} className="btn btn-accent disabled:opacity-60">{state === "sending" ? "Sending…" : kind === "demo" ? "Request my demo" : "Send message"}</button>
        </>
      )}
      {state === "error" && <p role="alert" className="text-sm text-[#e5484d]">{msg}</p>}
    </form>
  );
}
