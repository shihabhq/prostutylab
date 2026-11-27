# Deployment (two Vercel projects, one repo)

## Projects

| Project | Root directory | Domain (planned) |
| --- | --- | --- |
| prostutylab-client | `prostutylab-client` | `prostutylab.com` |
| prostutylab-admin | `prostutylab-admin` | `admin.prostutylab.com` |

Framework preset: Next.js. Node 20.9+ (22 recommended). Build command `npm run build` (the `prebuild` script is a no-op on Vercel because `src/shared` is committed). The admin raises the Server Action body limit to 12 MB for image uploads.

## Environment variables (names only)

**Client** (`prostutylab-client`)
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_SENDER_NAME`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ADMIN_WHATSAPP`, `REVALIDATE_SECRET`, `CRON_SECRET`, optional `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`.

**Admin** (`prostutylab-admin`)
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL` (the **client** URL, used to call `/api/revalidate`), `NEXT_PUBLIC_ADMIN_URL`, `REVALIDATE_SECRET` (identical to the client's).

Never add `SUPABASE_ACCESS_TOKEN`, `DATABASE_URL`, `DIRECT_URL` or `GEMINI_API_KEY` to Vercel; they are for local scripts only. `SUPABASE_SECRET_KEY` must be marked sensitive.

## Supabase auth URLs

1. Set `NEXT_PUBLIC_SITE_URL=https://prostutylab.com` and `NEXT_PUBLIC_ADMIN_URL=https://admin.prostutylab.com` in the root `.env`.
2. `node scripts/configure-auth.mjs` — sets Site URL and the allow-list: `/auth/confirm`, `/auth/callback`, `/reset-password` on both domains, plus localhost 3000/3001.
3. Confirm in Authentication → URL Configuration.

## Cron

- Database jobs already run in Supabase (`pg_cron`).
- Email sender: `vercel.json` in the client runs `/api/cron/email` daily (Hobby-safe). For every-minute sending run `select public.schedule_email_cron('https://prostutylab.com/api/cron/email', '<CRON_SECRET>');` once in the SQL editor (uses `pg_net`), or upgrade Vercel and change the schedule. The route accepts `Authorization: Bearer <CRON_SECRET>`.

## Database

Apply migrations from your machine (never from Vercel): `node scripts/migrate.mjs` (uses `DIRECT_URL`, falls back to the session pooler). Regenerate types with `node scripts/gen-types.mjs` and commit `shared/` and both `src/shared` copies.

## Domains / DNS

Point `prostutylab.com` and `admin.prostutylab.com` to the respective Vercel projects. Both must be HTTPS before launch so the Supabase cookies are `Secure`.

## Pre-launch checklist

- [ ] Root `.env` and both Vercel projects have identical `REVALIDATE_SECRET`; client has `CRON_SECRET`.
- [ ] `configure-auth.mjs` re-run with production URLs; test signup, confirm and reset on both apps.
- [ ] SMTP moved to a transactional provider (or Gmail limits accepted); SPF/DKIM set for the sender domain.
- [ ] `schedule_email_cron` configured (or Vercel Pro cron).
- [ ] Super admin created with `make-admin.mjs`; staff invited from Admins.
- [ ] Settings filled: WhatsApp, bKash text, support contacts, social links.
- [ ] Prices reviewed (batches and plan); batch WhatsApp community links added.
- [ ] Seeded questions reviewed/approved; *Serve only approved questions* switched on.
- [ ] Legal pages reviewed; contact page shows real contact details.
- [ ] Supabase backups / PITR enabled.
- [ ] `node scripts/test-rls.mjs` and `node scripts/test-flows.mjs` pass against the production project (they create and delete throw-away users).
- [ ] Lighthouse mobile run on `/`, a batch page, a quiz hub and a question-bank page (targets: LCP < 2.5 s, INP < 200 ms, CLS < 0.1).
- [ ] Submit `https://prostutylab.com/sitemap/0.xml` … `/sitemap/6.xml` in Search Console (listed in `robots.txt`).
- [ ] Load test an exam start burst (hundreds of simultaneous `save_answer` calls) on the target Supabase compute size.
