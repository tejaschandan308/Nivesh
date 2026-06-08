# Nivesh Context

Nivesh is a Next.js 14 App Router web application for AI-assisted mutual fund onboarding for first-time Indian investors. It uses Supabase for auth and Postgres, Claude for recommendation generation, Resend for summary emails, Tailwind CSS for UI, and Vercel-friendly server routes.

## Routes

- `/` landing page with value proposition and signup CTA.
- `/signup` and `/login` Supabase email/password auth plus Google OAuth.
- `/onboarding/profile` step 1: name, age, city, occupation.
- `/onboarding/financial` step 2: income, surplus, investments, dependents.
- `/onboarding/risk` step 3: six-question weighted risk profile with suitability mismatch warning.
- `/onboarding/recommendation` step 4: Claude-generated allocation cards and debounced horizon what-if.
- `/onboarding/simulate` step 5: SIP projection and simulation confirmation.
- `/dashboard` post-onboarding recommendation, SIP summary, and audit trail.
- `/disclaimer` standard investment disclaimer.

Protected pages are handled by `middleware.ts`, which redirects unauthenticated `/onboarding/*` and `/dashboard` requests to `/login`.

## Supabase Schema

SQL lives in `supabase/schema.sql`.

- `profiles`: one row per auth user with basic profile fields.
- `financial_profiles`: historical financial snapshots for each user.
- `risk_profiles`: questionnaire responses, risk score, and label.
- `recommendations`: allocation JSON, suitability summary, raw prompt, and raw response.
- `investment_simulations`: confirmed SIP simulation details.

Row Level Security is enabled on all tables. Policies restrict normal authenticated reads/writes to `auth.uid()`. App writes go through server-side API routes using `SUPABASE_SERVICE_ROLE_KEY`.

## Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
RESEND_API_KEY=
RESEND_FROM_EMAIL=Nivesh <onboarding@resend.dev>
```

Claude and Resend calls fail gracefully when their keys are missing so the flow can be exercised locally before secrets are configured.
