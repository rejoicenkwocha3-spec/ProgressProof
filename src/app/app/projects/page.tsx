import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { computeProgress, type Activity } from "@/lib/progress";
import { schemaMissing } from "@/lib/db";
import { Bar, SchemaBanner } from "@/components/app/ui";

export const metadata: Metadata = { title: "Projects" };

export default async function Projects() {
  const supabase = await createClient();
  const { data: projects, error } = await supabase.from("pp_projects").select("id,name,location,project_type,planned_start,planned_end").order("created_at", { ascending: false });
  if (schemaMissing(error)) return <><h1 className="h-lg mb-6">Projects</h1><SchemaBanner /></>;
  const { data: acts } = await supabase.from("pp_activities").select("*");
  const grouped = new Map<string, Activity[]>();
  (acts ?? []).forEach((a) => grouped.set(a.project_id, [...(grouped.get(a.project_id) ?? []), a as Activity]));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="h-lg">Projects</h1><Link href="/app/projects/new" className="btn btn-accent !py-3">New project</Link></div>
      {(projects ?? []).length === 0 ? (
        <div className="border border-dashed border-line bg-white p-12 text-center"><p className="font-display text-2xl">No projects yet</p><p className="mt-2 text-charcoal">Create a project to start tracking progress.</p></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects!.map((p) => { const pr = computeProgress(grouped.get(p.id) ?? []); return (
            <Link key={p.id} href={`/app/projects/${p.id}`} className="block border border-line bg-white p-6 transition-shadow hover:shadow-lg">
              <p className="text-xs uppercase tracking-[0.12em] text-indigo">{p.project_type.replace("-", " ")}</p>
              <h2 className="mt-2 font-display text-2xl">{p.name}</h2>{p.location && <p className="text-sm text-charcoal">{p.location}</p>}
              <div className="mt-5"><Bar actual={pr.actual} planned={pr.counts.total ? pr.planned : undefined} /></div>
              <p className="mt-2 flex justify-between text-sm text-charcoal"><span>{pr.counts.total ? `${Math.round(pr.actual)}% actual · ${Math.round(pr.planned)}% planned` : "No schedule yet"}</span><span>{pr.counts.atRisk ? `${pr.counts.atRisk} at risk` : ""}</span></p>
            </Link>); })}
        </div>
      )}
    </div>
  );
}
