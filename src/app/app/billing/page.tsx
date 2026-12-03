import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getUsage } from "@/lib/usage";
import { PLANS } from "@/lib/plans";
import { Bar, Card } from "@/components/app/ui";
import { PlanButton } from "@/components/app/PlanButton";

export const metadata: Metadata = { title: "Billing" };

export default async function Billing() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [usage, { data: sub }, { data: reqs }] = await Promise.all([
    getUsage(supabase, user!.id),
    supabase.from("pp_subscriptions").select("plan,status,activated_at,payment_ref").eq("user_id", user!.id).maybeSingle(),
    supabase.from("pp_plan_requests").select("id,plan,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const pending = (reqs ?? []).filter((r) => r.status === "pending");
  const lim = usage.plan.limits;
  return (
    <div className="space-y-8">
      <div><h1 className="h-lg">Billing</h1><p className="mt-1 text-charcoal">Manage your plan and see this month's usage.</p></div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Current plan">
          <p className="font-display text-4xl">{usage.plan.name}</p>
          <p className="mt-1 text-charcoal">{usage.plan.price ? `$${usage.plan.price} / month` : "Free"}{sub?.activated_at ? ` · active since ${new Date(sub.activated_at).toLocaleDateString()}` : ""}</p>
          {pending.length > 0 && <p role="status" className="mt-4 border-l-2 border-accent-dark bg-accent-soft/50 px-3 py-2 text-sm">Payment pending confirmation for the <strong className="capitalize">{pending[0].plan}</strong> plan (requested {new Date(pending[0].created_at).toLocaleDateString()}). We activate plans after verifying payment, usually within one business day.</p>}
        </Card>
        <Card title="Usage this month">
          {([["Projects", usage.projects, lim.projects], ["Captures", usage.captures, lim.captures], ["AI analyses", usage.analyses, lim.analyses]] as const).map(([l, u, m]) => (
            <div key={l} className="mb-4 last:mb-0"><div className="flex justify-between text-sm"><span>{l}</span><span>{u} / {m}</span></div><div className="mt-1.5"><Bar actual={(u / m) * 100} /></div></div>
          ))}
        </Card>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {PLANS.filter((p) => p.id !== "free").map((p) => {
          const current = usage.plan.id === p.id;
          return (
            <div key={p.id} className={`flex flex-col border p-6 ${p.highlight ? "border-ink bg-ink text-paper" : "border-line bg-white"}`}>
              <h2 className="font-display text-2xl">{p.name}</h2>
              <p className="mt-3 font-display text-5xl">${p.price}<span className="text-base opacity-60"> / mo</span></p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><span className={p.highlight ? "text-accent" : "text-indigo"}>✓</span>{f}</li>)}</ul>
              {current ? <p className="mt-6 border border-current/30 py-3 text-center text-sm">Your current plan</p> : <PlanButton plan={p.id} label={`Upgrade to ${p.name}`} defaultEmail={user!.email ?? ""} highlight={p.highlight} />}
            </div>
          );
        })}
      </div>
      <Card title="How payment works"><p className="text-charcoal">Checkout is handled by Selar. A redirect back from checkout is not treated as proof of payment: an administrator confirms the payment in Selar and activates your plan, and you'll get a notification here. If your plan isn't active after one business day, contact us with your Selar receipt.</p></Card>
    </div>
  );
}
