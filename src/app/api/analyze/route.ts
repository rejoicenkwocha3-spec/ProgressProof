import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getUsage } from "@/lib/usage";
import { AiError, analyseCapture, type Candidate } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  const body = z.object({ capture_id: z.string().uuid() }).safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });

  const { data: capture } = await supabase.from("pp_captures").select("*").eq("id", body.data.capture_id).maybeSingle();
  if (!capture) return NextResponse.json({ error: "Capture not found." }, { status: 404 });
  const { data: project } = await supabase.from("pp_projects").select("id,name,project_type").eq("id", capture.project_id).single();
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const usage = await getUsage(supabase, user.id);
  if (usage.analyses >= usage.plan.limits.analyses) return NextResponse.json({ error: `You've used all ${usage.plan.limits.analyses} analyses on the ${usage.plan.name} plan this month. Upgrade in Billing.` }, { status: 402 });

  const { data: acts } = await supabase.from("pp_activities").select("id,name,zone,trade,planned_start,planned_end,percent_complete").eq("project_id", project.id).lt("percent_complete", 100);
  const zone = (capture.zone ?? "").trim().toLowerCase();
  let candidates: Candidate[] = (acts ?? []) as Candidate[];
  if (zone) { const z = candidates.filter((a) => (a.zone ?? "").toLowerCase() === zone); if (z.length) candidates = z; }
  candidates = candidates.slice(0, 40);
  if (!candidates.length) return NextResponse.json({ error: "Add schedule activities to this project first. The analysis compares the image with your scheduled scope." }, { status: 422 });

  const dl = await supabase.storage.from("pp_captures").download(capture.storage_path);
  if (dl.error || !dl.data) return NextResponse.json({ error: "Couldn't read the stored image." }, { status: 502 });
  const imageBase64 = Buffer.from(await dl.data.arrayBuffer()).toString("base64");

  try {
    const { analysis, model } = await analyseCapture({ imageBase64, mimeType: capture.mime_type ?? "image/jpeg", projectName: project.name, projectType: project.project_type, zone: capture.zone, capturedOn: capture.captured_on, note: capture.note, activities: candidates });
    const valid = new Set(candidates.map((c) => c.id));
    const byId = new Map(candidates.map((c) => [c.id, c]));
    const usable = analysis.image_quality !== "poor";
    let updated = 0;
    if (usable) {
      for (const o of analysis.observations) {
        const a = byId.get(o.activity_id);
        if (!a || o.confidence === "low") continue;
        const next = Math.round(Math.max(a.percent_complete, o.observed_percent)); // progress never regresses automatically
        if (next > a.percent_complete) {
          const { error } = await supabase.from("pp_activities").update({ percent_complete: next, last_observed_at: new Date().toISOString(), source: "ai" }).eq("id", a.id);
          if (!error) updated++;
        }
      }
    }
    const devs = usable ? analysis.deviations.filter((d) => !d.activity_id || valid.has(d.activity_id)) : [];
    if (devs.length) await supabase.from("pp_deviations").insert(devs.map((d) => ({ project_id: project.id, capture_id: capture.id, activity_id: d.activity_id ?? null, severity: d.severity, description: d.description })));
    await supabase.from("pp_analyses").insert({ capture_id: capture.id, project_id: project.id, model, summary: analysis.summary, result: analysis });
    await supabase.from("pp_captures").update({ status: "analyzed" }).eq("id", capture.id);
    await supabase.from("pp_notifications").insert({ title: `Analysis complete: ${project.name}`, body: usable ? `${updated} activit${updated === 1 ? "y" : "ies"} updated, ${devs.length} deviation${devs.length === 1 ? "" : "s"} flagged.` : "The image quality was too low to assess progress. Try a clearer capture.", href: `/app/projects/${project.id}/captures` });
    return NextResponse.json({ ok: true, updated, deviations: devs.length, summary: analysis.summary, imageQuality: analysis.image_quality });
  } catch (e) {
    await supabase.from("pp_captures").update({ status: "failed" }).eq("id", capture.id);
    if (e instanceof AiError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("analyze", e);
    return NextResponse.json({ error: "Analysis failed unexpectedly." }, { status: 500 });
  }
}
