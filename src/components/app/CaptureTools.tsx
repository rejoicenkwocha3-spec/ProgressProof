"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCapture, resolveDeviation } from "@/app/app/actions";
import { ConfirmButton } from "./ui";

export function CaptureUploader({ projectId }: { projectId: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const files = (fd.getAll("file") as File[]).filter((f) => f.size > 0);
    if (!files.length) return setErr("Choose at least one image.");
    setBusy(true); setErr(null); setOk(null);
    let done = 0;
    for (const file of files) {
      const one = new FormData();
      one.set("file", file); one.set("project_id", projectId);
      ["zone", "captured_on", "note"].forEach((k) => one.set(k, String(fd.get(k) ?? "")));
      try {
        const res = await fetch("/api/captures", { method: "POST", body: one });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) { setErr(`${file.name}: ${j.error ?? "upload failed"}`); break; }
        done++;
      } catch { setErr(`${file.name}: network error`); break; }
    }
    setBusy(false);
    if (done) { setOk(`Uploaded ${done} capture${done === 1 ? "" : "s"}.`); form.current?.reset(); router.refresh(); }
  }
  return (
    <form ref={form} onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label" htmlFor="c-zone">Zone / level</label><input id="c-zone" name="zone" placeholder="e.g. Level 2" className="field" /></div>
        <div><label className="label" htmlFor="c-date">Captured on</label><input id="c-date" name="captured_on" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="field" /></div>
        <div><label className="label" htmlFor="c-note">Note</label><input id="c-note" name="note" maxLength={500} className="field" /></div>
      </div>
      <div><label className="label" htmlFor="c-file">Images (JPEG, PNG or WebP, up to 10 MB each)</label><input id="c-file" name="file" type="file" multiple accept="image/jpeg,image/png,image/webp" className="field" /></div>
      {err && <p role="alert" className="border-l-2 border-[#e5484d] bg-[#e5484d]/10 px-3 py-2 text-sm">{err}</p>}
      {ok && <p role="status" className="border-l-2 border-accent-dark bg-accent-soft/50 px-3 py-2 text-sm">{ok}</p>}
      <button disabled={busy} className="btn btn-dark !py-3 disabled:opacity-60">{busy ? "Uploading…" : "Upload captures"}</button>
    </form>
  );
}

export function CaptureActions({ id, projectId, status }: { id: string; projectId: string; status: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const router = useRouter();
  async function run() {
    setBusy(true); setMsg(null);
    try {
      const res = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ capture_id: id }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) setMsg({ ok: false, text: j.error ?? "Analysis failed." });
      else { setMsg({ ok: true, text: j.imageQuality === "poor" ? "Image quality too low to assess." : `${j.updated} activities updated, ${j.deviations} deviations flagged.` }); router.refresh(); }
    } catch { setMsg({ ok: false, text: "Network error. Please try again." }); }
    setBusy(false);
  }
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <button onClick={run} disabled={busy} className="btn btn-accent !px-4 !py-2.5 !text-sm disabled:opacity-60">{busy ? "Analysing…" : status === "analyzed" ? "Re-analyse" : "Analyse with AI"}</button>
      <ConfirmButton label="Delete" confirm="Delete this capture?" onConfirm={() => deleteCapture(id, projectId)} />
      {msg && <span role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-[#2f8f4e]" : "text-[#e5484d]"}>{msg.text}</span>}
    </div>
  );
}

export function ResolveButton({ id, projectId, resolved }: { id: string; projectId: string; resolved: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return <button disabled={pending} className="text-sm underline disabled:opacity-50" onClick={async () => { setPending(true); await resolveDeviation(id, projectId, !resolved); setPending(false); router.refresh(); }}>{resolved ? "Reopen" : "Mark resolved"}</button>;
}
