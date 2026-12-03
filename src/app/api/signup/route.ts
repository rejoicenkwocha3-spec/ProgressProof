import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  email: z.string().trim().email().max(200), password: z.string().min(8).max(200),
  name: z.string().trim().max(120).optional(), company: z.string().trim().max(160).optional(), plan: z.string().max(20).optional(),
});

/** Creates a pre-confirmed account (no email needed). Used only when SUPABASE_SERVICE_ROLE_KEY is set; otherwise the client falls back to normal sign-up. */
export async function POST(req: Request) {
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ fallback: true }, { status: 501 });
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Enter a valid email and a password of at least 8 characters." }, { status: 400 });
  const { error } = await admin.auth.admin.createUser({
    email: p.data.email, password: p.data.password, email_confirm: true,
    user_metadata: { full_name: p.data.name ?? "", company: p.data.company ?? "", plan_interest: p.data.plan ?? "free" },
  });
  if (error) {
    const exists = /already|registered|exists/i.test(error.message);
    return NextResponse.json({ error: exists ? "An account with this email already exists. Try logging in, or reset your password." : "Couldn't create the account. Please try again." }, { status: exists ? 409 : 502 });
  }
  return NextResponse.json({ ok: true });
}
