import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { computeProgress, type Activity } from "@/lib/progress";
import { Bar, Card, Gauge, Stat } from "@/components/app/ui";

const RISK_STYLE: Record<string, string> = { high: "text-[#c0392b]", medium: "text-[#b7791f]", low: "text-charcoal" };

export default async function Overview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: acts }, { count: openDev }, { data: analyses }] = await Promise.all([
    supabase.from("pp_activities").select("*").eq("project_id", id),
    supabase.from("pp_deviations").select("id", { count: "exact", head: true }).eq("project_id", id).eq("status", "open"),
    supabase.from("pp_analyses").select("summary,created_at,model").eq("project_id", id).order("created_at", { ascending: false }).limit(3),
  ]);
  const prog = computeProgress((acts ?? []) as Activity[]);
  if (!prog.counts.total) {
    return (
      <Card><div className="py-8 text-center"><p className="font-display text-2xl">Start with the schedule</p><p className="mx-auto mt-2 max-w-md text-charcoal">Import your activities from a CSV (or add them by hand). Progress, forecasts and AI analysis all compare against this plan.</p><Link href={`/app/projects/${id}/schedule`} className="btn btn-dark mt-5 !py-3">Add schedule</Link></div></Card>
    );
  }
  const weeks = prog.weeksVariance;
  const risks = prog.forecasts.filter((f) => f.risk === "high" || f.risk === "medium" || f.risk === "low").sort((a, b) => b.slipDays - a.slipDays).slice(0, 8);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Schedule variance" value={`${weeks >= 0 ? "+" : ""}${weeks.toFixed(1)}w`} sub={weeks >= 0 ? "Ahead of plan" : "Behind plan"} tone={weeks < -0.5 ? "bad" : weeks > 0.5 ? "good" : undefined} />
        <Stat label="Progress index (SPI)" value={prog.spi === null ? "—" : prog.spi.toFixed(2)} sub="Actual ÷ planned" tone={prog.spi !== null && prog.spi < 0.9 ? "bad" : undefined} />
        <Stat label="Activities at risk" value={prog.counts.atRisk} sub={`${prog.counts.complete} of ${prog.counts.total} complete`} tone={prog.counts.atRisk ? "bad" : "good"} />
        <Stat label="Forecast finish" value={prog.projectedFinish ?? "—"} sub={prog.plannedFinish ? `Planned ${prog.plannedFinish}` : undefined} tone={prog.projectedFinish && prog.plannedFinish && prog.projectedFinish > prog.plannedFinish ? "bad" : undefined} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <Card title="Actual vs planned"><Gauge actual={prog.actual} planned={prog.planned} />
          <dl className="mt-5 grid grid-cols-3 gap-2 text-center text-sm"><div><dt className="text-grey">Done</dt><dd className="font-display text-2xl">{prog.counts.complete}</dd></div><div><dt className="text-grey">In progress</dt><dd className="font-display text-2xl">{prog.counts.inProgress}</dd></div><div><dt className="text-grey">Not started</dt><dd className="font-display text-2xl">{prog.counts.notStarted}</dd></div></dl></Card>
        <Card title="Delay-risk forecast" action={<Link href={`/app/projects/${id}/schedule`} className="text-sm underline">Schedule</Link>}>
          {risks.length === 0 ? <p className="text-charcoal">No activities are forecast to finish late. Forecasts use each activity's observed pace.</p> : (
            <ul className="divide-y divide-line">{risks.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 py-3"><div className="min-w-0"><p className="truncate font-medium">{r.name}</p><p className="text-sm text-charcoal">{[r.zone, r.trade].filter(Boolean).join(" · ") || "—"} · planned finish {r.plannedEnd}</p></div><div className={`shrink-0 text-right text-sm ${RISK_STYLE[r.risk]}`}><p className="font-medium capitalize">{r.risk}</p><p>+{r.slipDays}d</p></div></li>))}</ul>
          )}
          <p className="mt-4 text-xs text-grey">Calculated deterministically: observed % complete ÷ days elapsed since planned start → projected finish.</p>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="By trade">{(() => {
          const m = new Map<string, { a: number; p: number; q: number }>();
          (acts ?? []).forEach((a) => { const k = a.trade || "Unassigned"; const f = prog.forecasts.find((x) => x.id === a.id)!; const v = m.get(k) ?? { a: 0, p: 0, q: 0 }; v.a += a.percent_complete * a.quantity; v.p += f.plannedPct * a.quantity; v.q += Number(a.quantity); m.set(k, v); });
          return <ul className="space-y-4">{[...m.entries()].map(([k, v]) => <li key={k}><div className="flex justify-between text-sm"><span>{k}</span><span>{Math.round(v.a / v.q)}% / {Math.round(v.p / v.q)}% planned</span></div><div className="mt-1.5"><Bar actual={v.a / v.q} planned={v.p / v.q} /></div></li>)}</ul>;
        })()}</Card>
        <Card title="Latest analyses" action={<Link href={`/app/projects/${id}/captures`} className="text-sm underline">Captures</Link>}>
          {(analyses ?? []).length === 0 ? <p className="text-charcoal">No analyses yet. Upload a capture and run an analysis. {openDev ? `${openDev} open deviation${openDev === 1 ? "" : "s"}.` : ""}</p> : <ul className="space-y-4 text-sm">{analyses!.map((a) => <li key={a.created_at}><p className="text-grey">{new Date(a.created_at).toLocaleString()}</p><p>{a.summary}</p></li>)}</ul>}
        </Card>
      </div>
    </div>
  );
}
