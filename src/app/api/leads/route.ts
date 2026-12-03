import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

const schema = z.object({
  kind: z.enum(["demo", "contact", "newsletter", "waitlist"]),
  email: z.string().trim().email().max(200),
  name: z.string().trim().max(120).optional(),
  company: z.string().trim().max(160).optional(),
  role: z.string().trim().max(120).optional(),
  message: z.string().trim().max(4000).optional(),
  source: z.string().trim().max(200).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  const { website: _hp, ...lead } = parsed.data;
  if (!supabaseConfigured()) return NextResponse.json({ error: "Backend is not configured." }, { status: 503 });
  const supabase = await createClient();
  const { error } = await supabase.from("pp_leads").insert(lead);
  if (error) {
    console.error("lead insert failed", error.message);
    return NextResponse.json({ error: "We couldn't save your request right now. Please try again shortly." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
