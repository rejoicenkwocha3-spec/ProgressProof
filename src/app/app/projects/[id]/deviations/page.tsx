import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/app/ui";
import { ResolveButton } from "@/components/app/CaptureTools";

export const metadata: Metadata = { title: "Deviations" };
const SEV: Record<string, string> = { high: "text-[#c0392b]", medium: "text-[#b7791f]", low: "text-charcoal" };

export default async function Deviations({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("pp_deviations").select("id,severity,description,status,created_at,pp_activities(name,zone)").eq("project_id", id).order("status").order("created_at", { ascending: false });
  const items = (data ?? []) as unknown as { id: string; severity: string; description: string; status: string; created_at: string; pp_activities: { name: string; zone: string | null } | null }[];
  return (
    <Card title={`Deviation log (${items.filter((i) => i.status === "open").length} open)`}>
      {items.length === 0 ? <p className="text-charcoal">Nothing flagged. When an AI analysis spots missing, incomplete or out-of-sequence work, it appears here with its severity.</p> : (
        <ul className="divide-y divide-line">{items.map((d) => (
          <li key={d.id} className={`flex flex-wrap items-start justify-between gap-4 py-4 ${d.status === "resolved" ? "opacity-55" : ""}`}>
            <div className="min-w-0"><p className={`text-xs font-medium uppercase tracking-[0.1em] ${SEV[d.severity]}`}>{d.severity}{d.status === "resolved" ? " · resolved" : ""}</p><p className="mt-1">{d.description}</p><p className="mt-1 text-sm text-grey">{d.pp_activities ? `${d.pp_activities.name}${d.pp_activities.zone ? ` · ${d.pp_activities.zone}` : ""} · ` : ""}{new Date(d.created_at).toLocaleDateString()}</p></div>
            <ResolveButton id={d.id} projectId={id} resolved={d.status === "resolved"} />
          </li>))}</ul>
      )}
    </Card>
  );
}
