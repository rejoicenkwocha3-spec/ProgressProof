import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ActionForm, Card } from "@/components/app/ui";
import { changePassword, updateProfile } from "../actions";

export const metadata: Metadata = { title: "Settings" };

export default async function Settings() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("pp_profiles").select("full_name,company").eq("id", user!.id).maybeSingle();
  return (
    <div className="max-w-[640px] space-y-6">
      <h1 className="h-lg">Settings</h1>
      <Card title="Profile">
        <ActionForm action={updateProfile} submit="Save profile">
          <div><label className="label" htmlFor="email">Email</label><input id="email" value={user?.email ?? ""} readOnly className="field bg-paper" /></div>
          <div><label className="label" htmlFor="full_name">Full name</label><input id="full_name" name="full_name" defaultValue={profile?.full_name ?? (user?.user_metadata?.full_name as string) ?? ""} className="field" /></div>
          <div><label className="label" htmlFor="company">Company</label><input id="company" name="company" defaultValue={profile?.company ?? (user?.user_metadata?.company as string) ?? ""} className="field" /></div>
        </ActionForm>
      </Card>
      <Card title="Change password">
        <ActionForm action={changePassword} submit="Update password">
          <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="field" /></div>
          <div><label className="label" htmlFor="confirm">Confirm new password</label><input id="confirm" name="confirm" type="password" minLength={8} required autoComplete="new-password" className="field" /></div>
        </ActionForm>
      </Card>
    </div>
  );
}
