"use client";
import Papa from "papaparse";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { parseSchedule, type ScheduleRow } from "@/lib/progress";
import { importSchedule, setActivityProgress, deleteActivity } from "@/app/app/actions";
import { ConfirmButton, Notice, type ActionResult } from "./ui";

export function ScheduleImport({ projectId, hasActivities }: { projectId: string; hasActivities: boolean }) {
  const [rows, setRows] = useState<ScheduleRow[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [mode, setMode] = useState<"append" | "replace">(hasActivities ? "append" : "replace");
  const [res, setRes] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function onFile(f: File | undefined) {
    setRes(null); setRows([]); setErrors([]);
    if (!f) return;
    if (f.size > 3 * 1024 * 1024) return setErrors(["The file is larger than 3 MB."]);
    setFileName(f.name);
    Papa.parse<Record<string, string>>(f, {
      header: true, skipEmptyLines: "greedy",
      complete: (r) => { const out = parseSchedule(r.data); setRows(out.rows); setErrors(out.errors.slice(0, 8).concat(out.errors.length > 8 ? [`…and ${out.errors.length - 8} more`] : [])); },
      error: () => setErrors(["Couldn't read that file. Is it a CSV?"]),
    });
  }
  const sample = "Activity,Zone,Trade,Start,Finish,Quantity,Unit\nFrame partitions,Level 1,Drywall,2026-01-05,2026-01-23,120,m\nMEP rough-in,Level 1,Electrical,2026-01-12,2026-02-06,80,m\nBoard and tape,Level 1,Drywall,2026-02-02,2026-02-27,600,m2\n";
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" id="csv" onChange={(e) => onFile(e.target.files?.[0])} />
        <label htmlFor="csv" className="btn btn-outline-dark !py-3 cursor-pointer">Choose CSV file</label>
        <a className="text-sm underline" href={`data:text/csv;charset=utf-8,${encodeURIComponent(sample)}`} download="progressproof-schedule-template.csv">Download template</a>
        {fileName && <span className="text-sm text-charcoal">{fileName}</span>}
      </div>
      <p className="text-sm text-charcoal">Columns: <code>Activity</code>, <code>Start</code>, <code>Finish</code> required; <code>Zone</code>, <code>Trade</code>, <code>Quantity</code>, <code>Unit</code> optional. Dates: YYYY-MM-DD or DD/MM/YYYY. Export from Excel, Primavera or MS Project as CSV.</p>
      {errors.length > 0 && <ul role="alert" className="list-disc space-y-1 border-l-2 border-[#e5484d] bg-[#e5484d]/10 py-2 pl-7 pr-3 text-sm">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
      {rows.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm"><strong>{rows.length}</strong> valid activit{rows.length === 1 ? "y" : "ies"} ready to import{errors.length ? " (rows with errors will be skipped)" : ""}.</p>
          {hasActivities && <fieldset className="flex gap-5 text-sm"><label className="flex items-center gap-2"><input type="radio" checked={mode === "append"} onChange={() => setMode("append")} /> Add to existing schedule</label><label className="flex items-center gap-2"><input type="radio" checked={mode === "replace"} onChange={() => setMode("replace")} /> Replace existing schedule</label></fieldset>}
          <button disabled={pending} className="btn btn-dark !py-3 disabled:opacity-60" onClick={() => start(async () => { const r = await importSchedule(projectId, rows, mode); setRes(r); if (r.ok) { setRows([]); setFileName(""); if (input.current) input.current.value = ""; router.refresh(); } })}>{pending ? "Importing…" : `Import ${rows.length} activities`}</button>
        </div>
      )}
      <Notice r={res} />
    </div>
  );
}

export function ProgressEditor({ id, projectId, value }: { id: string; projectId: string; value: number }) {
  const [v, setV] = useState(value);
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();
  return (
    <span className="inline-flex items-center gap-2">
      <label className="sr-only" htmlFor={`p-${id}`}>Percent complete</label>
      <input id={`p-${id}`} type="number" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} className="field !w-20 !py-1.5 text-right" />
      <button disabled={pending || v === value || v < 0 || v > 100 || Number.isNaN(v)} onClick={() => start(async () => { const r = await setActivityProgress(id, projectId, v); setErr(r.ok ? null : r.error); if (r.ok) router.refresh(); })} className="text-sm underline disabled:opacity-40">{pending ? "…" : "Save"}</button>
      {err && <span role="alert" className="text-xs text-[#e5484d]">{err}</span>}
    </span>
  );
}

export function DeleteActivity({ id, projectId }: { id: string; projectId: string }) {
  return <ConfirmButton label="Delete" confirm="Delete this activity?" onConfirm={() => deleteActivity(id, projectId)} />;
}
