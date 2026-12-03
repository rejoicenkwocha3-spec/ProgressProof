"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { getUsage } from "@/lib/usage";
import { planById } from "@/lib/plans";

type Result = { ok: true; message?: string; link?: string } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });

async function authed() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

const projectSchema = z.object({
  name: z.string().trim().min(1, "Give the project a name.").max(160),
  location: z.string().trim().max(200).optional(),
  project_type: z.enum(["commercial", "data-center", "industrial", "healthcare", "multifamily", "education", "airport", "other"]),
  planned_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  planned_end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional(),
});

export async function createProject(_: Result | null, fd: FormData): Promise<Result> {
  const { supabase, user } = await authed();
  const p = projectSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return fail(p.error.issues[0].message);
  if (p.data.planned_start && p.data.planned_end && p.data.planned_end < p.data.planned_start) return fail("The end date is before the start date.");
  const usage = await getUsage(supabase, user.id);
  if (usage.projects >= usage.plan.limits.projects) return fail(`Your ${usage.plan.name} plan allows ${usage.plan.limits.projects} project${usage.plan.limits.projects === 1 ? "" : "s"}. Upgrade in Billing to add more.`);
  const { data, error } = await supabase.from("pp_projects").insert({ ...p.data, planned_start: p.data.planned_start || null, planned_end: p.data.planned_end || null }).select("id").single();
  if (error) return fail("Couldn't create the project. Please try again.");
  revalidatePath("/app", "layout");
  redirect(`/app/projects/${data.id}`);
}

export async function deleteProject(id: string): Promise<Result> {
  const { supabase } = await authed();
  if (!z.string().uuid().safeParse(id).success) return fail("Invalid project.");
  const { data: caps } = await supabase.from("pp_captures").select("storage_path").eq("project_id", id);
  const { error } = await supabase.from("pp_projects").delete().eq("id", id);
  if (error) return fail("Couldn't delete the project.");
  if (caps?.length) await supabase.storage.from("pp_captures").remove(caps.map((c) => c.storage_path));
  revalidatePath("/app", "layout");
  return { ok: true };
}

const rowSchema = z.object({
  name: z.string().trim().min(1).max(200), zone: z.string().trim().max(120).nullable(), trade: z.string().trim().max(120).nullable(),
  planned_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), planned_end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  quantity: z.number().positive().max(1e9), unit: z.string().trim().max(30).nullable(),
}).refine((r) => r.planned_end >= r.planned_start, "end before start");

export async function importSchedule(projectId: string, rows: unknown, mode: "append" | "replace"): Promise<Result> {
  const { supabase } = await authed();
  const parsed = z.array(rowSchema).min(1).max(2000).safeParse(rows);
  if (!parsed.success) return fail("Some schedule rows are invalid. Check the file and try again.");
  const { data: project } = await supabase.from("pp_projects").select("id").eq("id", projectId).maybeSingle();
  if (!project) return fail("Project not found.");
  if (mode === "replace") { const { error } = await supabase.from("pp_activities").delete().eq("project_id", projectId); if (error) return fail("Couldn't clear the existing schedule."); }
  for (let i = 0; i < parsed.data.length; i += 200) {
    const { error } = await supabase.from("pp_activities").insert(parsed.data.slice(i, i + 200).map((r) => ({ ...r, project_id: projectId })));
    if (error) return fail("Import stopped part-way: " + error.message);
  }
  revalidatePath(`/app/projects/${projectId}`, "layout");
  return { ok: true, message: `Imported ${parsed.data.length} activities.` };
}

export async function addActivity(projectId: string, _: Result | null, fd: FormData): Promise<Result> {
  const { supabase } = await authed();
  const r = rowSchema.safeParse({
    name: fd.get("name"), zone: String(fd.get("zone") ?? "").trim() || null, trade: String(fd.get("trade") ?? "").trim() || null,
    planned_start: fd.get("planned_start"), planned_end: fd.get("planned_end"), quantity: Number(fd.get("quantity") || 1), unit: String(fd.get("unit") ?? "").trim() || null,
  });
  if (!r.success) return fail("Check the activity name, dates (end must not be before start) and quantity.");
  const { error } = await supabase.from("pp_activities").insert({ ...r.data, project_id: projectId });
  if (error) return fail("Couldn't add the activity.");
  revalidatePath(`/app/projects/${projectId}`, "layout");
  return { ok: true, message: "Activity added." };
}

export async function setActivityProgress(id: string, projectId: string, percent: number): Promise<Result> {
  const { supabase } = await authed();
  const v = z.number().min(0).max(100).safeParse(percent);
  if (!v.success) return fail("Progress must be between 0 and 100.");
  const { error } = await supabase.from("pp_activities").update({ percent_complete: Math.round(v.data), last_observed_at: new Date().toISOString(), source: "manual" }).eq("id", id);
  if (error) return fail("Couldn't update progress.");
  revalidatePath(`/app/projects/${projectId}`, "layout");
  return { ok: true };
}

export async function deleteActivity(id: string, projectId: string): Promise<Result> {
  const { supabase } = await authed();
  const { error } = await supabase.from("pp_activities").delete().eq("id", id);
  if (error) return fail("Couldn't delete the activity.");
  revalidatePath(`/app/projects/${projectId}`, "layout");
  return { ok: true };
}

export async function deleteCapture(id: string, projectId: string): Promise<Result> {
  const { supabase } = await authed();
  const { data: c } = await supabase.from("pp_captures").select("storage_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("pp_captures").delete().eq("id", id);
  if (error) return fail("Couldn't delete the capture.");
  if (c) await supabase.storage.from("pp_captures").remove([c.storage_path]);
  revalidatePath(`/app/projects/${projectId}`, "layout");
  return { ok: true };
}

export async function resolveDeviation(id: string, projectId: string, resolved: boolean): Promise<Result> {
  const { supabase } = await authed();
  const { error } = await supabase.from("pp_deviations").update({ status: resolved ? "resolved" : "open", resolved_at: resolved ? new Date().toISOString() : null }).eq("id", id);
  if (error) return fail("Couldn't update the deviation.");
  revalidatePath(`/app/projects/${projectId}`, "layout");
  return { ok: true };
}

export async function markNotificationsRead(): Promise<Result> {
  const { supabase, user } = await authed();
  await supabase.from("pp_notifications").update({ read: true }).eq("user_id", user.id).eq("read", false);
  revalidatePath("/app", "layout");
  return { ok: true };
}

export async function updateProfile(_: Result | null, fd: FormData): Promise<Result> {
  const { supabase, user } = await authed();
  const v = z.object({ full_name: z.string().trim().max(120), company: z.string().trim().max(160) }).safeParse(Object.fromEntries(fd));
  if (!v.success) return fail("Check your details and try again.");
  const { error } = await supabase.from("pp_profiles").upsert({ id: user.id, ...v.data });
  if (error) return fail("Couldn't save your profile.");
  revalidatePath("/app", "layout");
  return { ok: true, message: "Profile saved." };
}

export async function changePassword(_: Result | null, fd: FormData): Promise<Result> {
  const { supabase } = await authed();
  const pw = String(fd.get("password") ?? "");
  if (pw.length < 8) return fail("Password must be at least 8 characters.");
  if (pw !== String(fd.get("confirm") ?? "")) return fail("The two passwords don't match.");
  const { error } = await supabase.auth.updateUser({ password: pw });
  if (error) return fail(error.message);
  return { ok: true, message: "Password updated." };
}

export async function requestPlan(plan: string, paymentEmail: string): Promise<Result> {
  const { supabase, user } = await authed();
  const p = planById(plan);
  if (p.id === "free" || !p.link) return fail("Choose a paid plan.");
  const email = z.string().email().safeParse(paymentEmail.trim());
  if (!email.success) return fail("Enter the email address you'll use at checkout so we can match your payment.");
  const { data: existing } = await supabase.from("pp_plan_requests").select("id").eq("user_id", user.id).eq("status", "pending").eq("plan", p.id).maybeSingle();
  if (!existing) {
    const { error } = await supabase.from("pp_plan_requests").insert({ plan: p.id, payment_email: email.data, status: "pending" });
    if (error) return fail("Couldn't record your request. Please try again.");
  }
  revalidatePath("/app/billing");
  return { ok: true, link: p.link };
}

export async function activatePlan(requestId: string, paymentRef: string): Promise<Result> {
  const { user } = await authed();
  if (!isAdminEmail(user.email)) return fail("You don't have permission to do that.");
  const admin = createAdminClient();
  if (!admin) return fail("SUPABASE_SERVICE_ROLE_KEY isn't configured on the server.");
  const { data: req } = await admin.from("pp_plan_requests").select("*").eq("id", requestId).maybeSingle();
  if (!req || req.status !== "pending") return fail("Request not found or already handled.");
  const up = await admin.from("pp_subscriptions").upsert({ user_id: req.user_id, plan: req.plan, status: "active", payment_ref: paymentRef.trim().slice(0, 200) || null, activated_at: new Date().toISOString(), updated_at: new Date().toISOString() });
  if (up.error) return fail("Couldn't activate the plan.");
  await admin.from("pp_plan_requests").update({ status: "activated" }).eq("id", requestId);
  await admin.from("pp_notifications").insert({ user_id: req.user_id, title: `Your ${planById(req.plan).name} plan is active`, body: "Thanks for subscribing. Your new limits apply immediately.", href: "/app/billing" });
  revalidatePath("/app/admin");
  return { ok: true, message: "Plan activated." };
}
