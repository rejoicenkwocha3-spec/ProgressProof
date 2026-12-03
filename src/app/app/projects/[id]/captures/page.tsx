import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/app/ui";
import { CaptureActions, CaptureUploader } from "@/components/app/CaptureTools";

export const metadata: Metadata = { title: "Captures" };
const BADGE: Record<string, string> = { uploaded: "bg-mist", analyzed: "bg-accent", failed: "bg-[#e5484d]/20" };

export default async function Captures({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: caps } = await supabase.from("pp_captures").select("id,zone,captured_on,note,file_name,status,storage_path,created_at").eq("project_id", id).order("created_at", { ascending: false }).limit(60);
  const { data: analyses } = await supabase.from("pp_analyses").select("capture_id,summary,created_at").eq("project_id", id).order("created_at", { ascending: false });
  const signed = caps?.length ? await supabase.storage.from("pp_captures").createSignedUrls(caps.map((c) => c.storage_path), 3600) : { data: [] as { path: string | null; signedUrl: string }[] };
  const url = new Map((signed.data ?? []).map((s) => [s.path, s.signedUrl]));
  const latest = new Map<string, string>();
  (analyses ?? []).forEach((a) => { if (!latest.has(a.capture_id)) latest.set(a.capture_id, a.summary ?? ""); });
  return (
    <div className="space-y-6">
      <Card title="Upload site captures"><CaptureUploader projectId={id} /></Card>
      <div className="space-y-4">
        {(caps ?? []).length === 0 && <div className="border border-dashed border-line bg-white p-10 text-center text-charcoal">No captures yet. Upload photos or 360° stills, tag the zone, then run an analysis against your schedule.</div>}
        {(caps ?? []).map((c) => (
          <article key={c.id} className="grid gap-5 border border-line bg-white p-5 sm:grid-cols-[200px_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {url.get(c.storage_path) ? <img src={url.get(c.storage_path) ?? undefined} alt={c.file_name ?? "Site capture"} className="aspect-[4/3] w-full bg-mist object-cover" /> : <div className="aspect-[4/3] bg-mist" />}
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-3"><h3 className="truncate font-medium">{c.file_name ?? "Capture"}</h3><span className={`rounded px-2 py-0.5 text-xs capitalize ${BADGE[c.status]}`}>{c.status === "uploaded" ? "Not analysed" : c.status}</span></div>
              <p className="text-sm text-charcoal">{[c.zone, c.captured_on, c.note].filter(Boolean).join(" · ")}</p>
              {latest.get(c.id) && <p className="border-l-2 border-indigo pl-3 text-sm">{latest.get(c.id)}</p>}
              <CaptureActions id={c.id} projectId={id} status={c.status} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
