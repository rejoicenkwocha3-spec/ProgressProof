import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppNav } from "@/components/app/AppNav";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | ProgressProof" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ count }, { data: profile }] = await Promise.all([
    supabase.from("pp_notifications").select("id", { count: "exact", head: true }).eq("read", false),
    supabase.from("pp_profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ]);
  const name = profile?.full_name || (user.user_metadata?.full_name as string) || "";
  return (
    <div className="flex min-h-screen flex-col bg-[#efefef] lg:flex-row">
      <AppNav name={name} email={user.email ?? ""} unread={count ?? 0} admin={isAdminEmail(user.email)} />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10"><div className="mx-auto max-w-[1100px]">{children}</div></main>
    </div>
  );
}
