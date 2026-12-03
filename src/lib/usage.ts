import type { SupabaseClient } from "@supabase/supabase-js";
import { PLANS, planById, type Plan } from "./plans";

export type Usage = { plan: Plan; projects: number; captures: number; analyses: number };

export async function getUsage(supabase: SupabaseClient, userId: string): Promise<Usage> {
  const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)).toISOString();
  const [sub, projects, captures, analyses] = await Promise.all([
    supabase.from("pp_subscriptions").select("plan,status").eq("user_id", userId).maybeSingle(),
    supabase.from("pp_projects").select("id", { count: "exact", head: true }),
    supabase.from("pp_captures").select("id", { count: "exact", head: true }).gte("created_at", monthStart),
    supabase.from("pp_analyses").select("id", { count: "exact", head: true }).gte("created_at", monthStart),
  ]);
  const plan = sub.data && sub.data.status === "active" ? planById(sub.data.plan) : PLANS[0];
  return { plan, projects: projects.count ?? 0, captures: captures.count ?? 0, analyses: analyses.count ?? 0 };
}
