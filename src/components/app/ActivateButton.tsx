"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { activatePlan } from "@/app/app/actions";

export function ActivateButton({ id }: { id: string }) {
  const [ref, setRef] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [p, start] = useTransition();
  const router = useRouter();
  return (
    <span className="flex flex-wrap items-center gap-2">
      <input aria-label="Selar order reference" placeholder="Selar order ref" value={ref} onChange={(e) => setRef(e.target.value)} className="field !w-44 !py-2" />
      <button disabled={p || !ref.trim()} className="btn btn-dark !px-4 !py-2 !text-sm disabled:opacity-50" onClick={() => start(async () => { const r = await activatePlan(id, ref); if (!r.ok) setErr(r.error); else router.refresh(); })}>{p ? "…" : "Confirm payment & activate"}</button>
      {err && <span role="alert" className="text-xs text-[#e5484d]">{err}</span>}
    </span>
  );
}
