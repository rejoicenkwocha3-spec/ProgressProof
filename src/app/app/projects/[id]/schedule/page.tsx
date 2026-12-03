import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { forecastActivity, type Activity } from "@/lib/progress";
import { ActionForm, Bar, Card } from "@/components/app/ui";
import { DeleteActivity, ProgressEditor, ScheduleImport } from "@/components/app/ScheduleTools";
import { addActivity } from "../../../actions";

export const metadata: Metadata = { title: "Schedule" };

export default async function Schedule({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("pp_activities").select("*").eq("project_id", id).order("planned_start").order("name");
  const acts = (data ?? []) as Activity[];
  const today = new Date().toISOString().slice(0, 10);
  const add = addActivity.bind(null, id);
  return (
    <div className="space-y-6">
      <Card title="Import schedule"><ScheduleImport projectId={id} hasActivities={acts.length > 0} /></Card>
      <Card title={`Activities (${acts.length})`}>
        {acts.length === 0 ? <p className="text-charcoal">No activities yet. Import a CSV above or add one below.</p> : (
          <div className="-mx-5 overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-[0.1em] text-grey"><tr><th className="px-5 py-3 font-normal">Activity</th><th className="px-3 font-normal">Zone / trade</th><th className="px-3 font-normal">Planned</th><th className="w-40 px-3 font-normal">Actual vs plan</th><th className="px-3 font-normal">Risk</th><th className="px-3 font-normal">% complete</th><th className="px-5" /></tr></thead>
            <tbody className="divide-y divide-line">{acts.map((a) => { const f = forecastActivity(a, today); return (
              <tr key={a.id} className="align-middle"><td className="px-5 py-3 font-medium">{a.name}{a.source === "ai" && <span className="ml-2 rounded bg-indigo-soft/40 px-1.5 py-0.5 text-[10px] uppercase text-indigo">AI</span>}</td>
                <td className="px-3 text-charcoal">{[a.zone, a.trade].filter(Boolean).join(" · ") || "—"}</td><td className="px-3 text-charcoal">{a.planned_start} → {a.planned_end}</td>
                <td className="px-3"><Bar actual={a.percent_complete} planned={f.plannedPct} /></td>
                <td className={`px-3 capitalize ${f.risk === "high" ? "text-[#c0392b]" : f.risk === "medium" ? "text-[#b7791f]" : "text-charcoal"}`}>{f.risk === "notDue" ? "Not due" : f.risk}{f.slipDays > 0 ? ` +${f.slipDays}d` : ""}</td>
                <td className="px-3"><ProgressEditor id={a.id} projectId={id} value={a.percent_complete} /></td><td className="px-5 text-right"><DeleteActivity id={a.id} projectId={id} /></td></tr>); })}</tbody>
          </table></div>
        )}
      </Card>
      <Card title="Add an activity">
        <ActionForm action={add} submit="Add activity">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2"><label className="label" htmlFor="a-name">Activity</label><input id="a-name" name="name" required className="field" /></div>
            <div><label className="label" htmlFor="a-zone">Zone</label><input id="a-zone" name="zone" className="field" /></div>
            <div><label className="label" htmlFor="a-trade">Trade</label><input id="a-trade" name="trade" className="field" /></div>
            <div><label className="label" htmlFor="a-s">Start</label><input id="a-s" name="planned_start" type="date" required className="field" /></div>
            <div><label className="label" htmlFor="a-e">Finish</label><input id="a-e" name="planned_end" type="date" required className="field" /></div>
            <div><label className="label" htmlFor="a-q">Quantity (weight)</label><input id="a-q" name="quantity" type="number" step="any" min="0.0001" defaultValue={1} className="field" /></div>
            <div><label className="label" htmlFor="a-u">Unit</label><input id="a-u" name="unit" className="field" /></div>
          </div>
        </ActionForm>
      </Card>
    </div>
  );
}
