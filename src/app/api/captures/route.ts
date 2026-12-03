import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getUsage } from "@/lib/usage";

const MAX = 10 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45) return "image/webp";
  return null;
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const projectId = String(form?.get("project_id") ?? "");
  if (!form || !(file instanceof File) || !/^[0-9a-f-]{36}$/i.test(projectId)) return NextResponse.json({ error: "Choose an image and a project." }, { status: 400 });
  if (file.size === 0 || file.size > MAX) return NextResponse.json({ error: "Images must be between 1 byte and 10 MB." }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniff(bytes);
  if (!mime || !TYPES[mime]) return NextResponse.json({ error: "Only JPEG, PNG or WebP images are supported." }, { status: 400 });

  const { data: project } = await supabase.from("pp_projects").select("id").eq("id", projectId).maybeSingle();
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
  const usage = await getUsage(supabase, user.id);
  if (usage.captures >= usage.plan.limits.captures) return NextResponse.json({ error: `You've used all ${usage.plan.limits.captures} captures on the ${usage.plan.name} plan this month. Upgrade in Billing.` }, { status: 402 });

  const path = `${user.id}/${projectId}/${crypto.randomUUID()}.${TYPES[mime]}`;
  const up = await supabase.storage.from("pp_captures").upload(path, bytes, { contentType: mime, upsert: false });
  if (up.error) { console.error("upload", up.error.message); return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 502 }); }
  const capturedOn = String(form.get("captured_on") ?? "").match(/^\d{4}-\d{2}-\d{2}$/) ? String(form.get("captured_on")) : new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase.from("pp_captures").insert({
    project_id: projectId, zone: String(form.get("zone") ?? "").trim().slice(0, 120) || null, captured_on: capturedOn,
    note: String(form.get("note") ?? "").trim().slice(0, 500) || null, storage_path: path, file_name: file.name.slice(0, 200), mime_type: mime, size_bytes: file.size,
  }).select("id").single();
  if (error) { await supabase.storage.from("pp_captures").remove([path]); console.error("capture insert", error.message); return NextResponse.json({ error: "Couldn't save the capture record." }, { status: 502 }); }
  return NextResponse.json({ ok: true, id: data.id });
}
