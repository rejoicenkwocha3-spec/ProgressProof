import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { computeProgress, type Activity } from "@/lib/progress";
import { getUsage } from "@/lib/usage";
import { schemaMissing } from "@/lib/db";
import { Bar, Card, SchemaBanner, Stat } from "@/components/app/ui";

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: projects, error } = await supabase.from("pp_projects").select("id,name,location,project_type,planned_end").order("created_at", { ascending: false });
  if (schemaMissing(error)) return <><h1 className="h-lg mb-6">Dashboard</h1><SchemaBanner /></>;
  const [{ data: acts }, { count: openDev }, { data: notes }, usage] = await Promise.all([
    supabase.from("pp_activities").select("*"),
    supabase.from("pp_deviations").select("id", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("pp_notifications").select("id,title,body,href,read,created_at").order("created_at", { ascending: false }).limit(5),
    getUsage(supabase, user!.id),
  ]);
  const byProject = new Map<string, Activity[]>();
  (acts ?? []).forEach((a) => byProject.set(a.project_id, [...(byProject.get(a.project_id) ?? []), a as Activity]));
  const rows = (projects ?? []).map((p) => ({ p, prog: computeProgress(byProject.get(p.id) ?? []) }));
  const withData = rows.filter((r) => r.prog.counts.total > 0);
  const avg = (f: (r: (typeof rows)[number]) => number) => (withData.length ? withData.reduce((s, r) => s + f(r), 0) / withData.length : 0);
  const atRisk = rows.reduce((s, r) => s + r.prog.counts.atRisk, 0);
  const lim = usage.plan.limits;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="h-lg">Dashboard</h1><p className="mt-1 text-charcoal">Your portfolio at a glance. Plan: <strong>{usage.plan.name}</strong></p></div>
        <Link href="/app/projects/new" className="btn btn-accent !py-3">New project</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Projects" value={rows.length} sub={`${usage.projects} of ${lim.projects} on plan`} />
        <Stat label="Avg. actual vs planned" value={withData.length ? `${Math.round(avg((r) => r.prog.actual))}%` : "—"} sub={withData.length ? `Planned ${Math.round(avg((r) => r.prog.planned))}%` : "Import a schedule to begin"} tone={withData.length && avg((r) => r.prog.variance) < -5 ? "bad" : undefined} />
        <Stat label="Activities at risk" value={atRisk} sub="Forecast to finish 5+ days late" tone={atRisk > 0 ? "bad" : "good"} />
        <Stat label="Open deviations" value={openDev ?? 0} sub="Flagged from site captures" tone={(openDev ?? 0) > 0 ? "bad" : undefined} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Projects" action={<Link href="/app/projects" className="text-sm underline">View all</Link>}>
          {rows.length === 0 ? (
            <div className="py-6 text-center"><p className="font-display text-2xl">No projects yet</p><p className="mx-auto mt-2 max-w-sm text-charcoal">Create a project, import its schedule, then upload site captures to see actual progress against plan.</p><Link href="/app/projects/new" className="btn btn-dark mt-5 !py-3">Create your first project</Link></div>
          ) : (
            <ul className="divide-y divide-line">
              {rows.slice(0, 6).map(({ p, prog }) => (
                <li key={p.id} className="py-4"><Link href={`/app/projects/${p.id}`} className="block hover:opacity-80">
                  <div className="flex items-baseline justify-between gap-4"><span className="font-medium">{p.name}</span><span className={`text-sm ${prog.variance < -5 ? "text-[#c0392b]" : "text-charcoal"}`}>{prog.counts.total ? `${Math.round(prog.actual)}% / ${Math.round(prog.planned)}% planned` : "No schedule"}</span></div>
                  <div className="mt-2"><Bar actual={prog.actual} planned={prog.counts.total ? prog.planned : undefined} /></div>
                </Link></li>
              ))}
            </ul>
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Usage this month">
            {([["Projects", usage.projects, lim.projects], ["Captures", usage.captures, lim.captures], ["AI analyses", usage.analyses, lim.analyses]] as const).map(([l, u, m]) => (
              <div key={l} className="mb-4 last:mb-0"><div className="flex justify-between text-sm"><span>{l}</span><span>{u} / {m}</span></div><div className="mt-1.5"><Bar actual={(u / m) * 100} /></div></div>
            ))}
            {usage.plan.id === "free" && <Link href="/app/billing" className="mt-2 inline-block text-sm underline">Upgrade for higher limits</Link>}
          </Card>
          <Card title="Recent notifications" action={<Link href="/app/notifications" className="text-sm underline">All</Link>}>
            {(notes ?? []).length === 0 ? <p className="text-sm text-charcoal">Nothing yet. Analyses and plan changes will appear here.</p> : (
              <ul className="space-y-3 text-sm">{notes!.map((n) => <li key={n.id}><Link href={n.href || "/app/notifications"} className="block hover:opacity-80"><span className={n.read ? "" : "font-medium"}>{n.title}</span>{n.body && <span className="block text-charcoal">{n.body}</span>}</Link></li>)}</ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
