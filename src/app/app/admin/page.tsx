import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { Card } from "@/components/app/ui";
import { ActivateButton } from "@/components/app/ActivateButton";

export const metadata: Metadata = { title: "Admin" };

export default async function Admin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!isAdminEmail(user?.email)) notFound();
  const admin = createAdminClient();
  if (!admin) return <Card title="Admin"><p>Set <code>SUPABASE_SERVICE_ROLE_KEY</code> on the server to enable plan activation.</p></Card>;
  const { data: reqs } = await admin.from("pp_plan_requests").select("id,user_id,plan,payment_email,status,created_at").order("created_at", { ascending: false }).limit(50);
  const ids = [...new Set((reqs ?? []).map((r) => r.user_id))];
  const emails = new Map<string, string>();
  for (const id of ids) { const { data } = await admin.auth.admin.getUserById(id); if (data.user?.email) emails.set(id, data.user.email); }
  return (
    <div className="space-y-6">
      <h1 className="h-lg">Plan requests</h1>
      <p className="text-charcoal">Verify each payment in your Selar dashboard (match the checkout email and amount), then activate.</p>
      <Card>{(reqs ?? []).length === 0 ? <p className="text-charcoal">No requests yet.</p> : (
        <ul className="divide-y divide-line">{reqs!.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div><p className="font-medium capitalize">{r.plan} · {r.status}</p><p className="text-sm text-charcoal">Account: {emails.get(r.user_id) ?? r.user_id} · checkout email: {r.payment_email ?? "n/a"} · {new Date(r.created_at).toLocaleString()}</p></div>{r.status === "pending" && <ActivateButton id={r.id} />}</li>))}</ul>
      )}</Card>
    </div>
  );
}
