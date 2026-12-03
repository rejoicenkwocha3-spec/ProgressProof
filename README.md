# ProgressProof

Construction progress intelligence: compare site captures with the schedule, forecast delays, document what was built.
Next.js 15 · React 19 · TypeScript · Tailwind 4 · Supabase (auth, Postgres, storage, RLS) · Gemini (vision analysis).

## Setup
1. `cp .env.example .env.local` and fill in values.
2. Supabase Dashboard → SQL Editor: run `supabase/migrations/0001_init.sql`.
3. Supabase → Authentication → URL Configuration: set Site URL and add `<site>/auth/callback` to Redirect URLs.
4. **Email delivery:** Supabase's built-in SMTP is heavily rate-limited and may only deliver to team members. For real users, configure custom SMTP (Auth → SMTP), or turn off "Confirm email" (Auth → Providers → Email) if you don't want confirmation.
5. `npm install && npm run dev`. Deploy to Vercel with the same env vars.

## Billing
Plans use Selar links (env `NEXT_PUBLIC_PAYMENT_LINK_*`). A redirect is never treated as payment: users file a plan request, an admin (`ADMIN_EMAILS`) verifies it in Selar and activates it at `/app/admin` (needs `SUPABASE_SERVICE_ROLE_KEY`).

## Status / limitations
- AI analysis needs `GEMINI_API_KEY`; it was not available in development, so that path is implemented but untested end-to-end.
- Testimonials, quotes and stats on the marketing site are labelled placeholders. Replace with real, approved content.
- Reference-site customer logos, people and results were deliberately not reproduced.
- Imagery is original SVG; fonts are Google substitutes for the reference's proprietary fonts.
