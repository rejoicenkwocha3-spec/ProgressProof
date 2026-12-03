import { createClient } from "@supabase/supabase-js";

/** Service-role client. Server-only; used solely by the admin plan-activation action. */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
export const isAdminEmail = (email?: string | null) =>
  Boolean(email) && (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).includes(email!.toLowerCase());
