# Manual steps for the owner

Everything below needs a human (dashboards, accounts, business decisions). Nothing here blocks local development.

## 1. Before you can log in as admin

1. Run the client: `cd prostutylab-client && npm run dev` (http://localhost:3000).
2. Register an account at `/register` and confirm the email. (If email is not arriving yet, see section 3.)
3. Promote yourself: `node scripts/make-admin.mjs you@example.com` (default role `super_admin`).
4. Run the admin: `cd prostutylab-admin && npm run dev` (http://localhost:3001) and sign in with the same email and password.

## 2. Environment variables to add to the root `.env`

Already present: Supabase keys, DB URLs, SMTP, access token, admin WhatsApp number, Gemini key.

| Variable | Why | Notes |
| --- | --- | --- |
| `REVALIDATE_SECRET` | admin → client cache refresh | `scripts/sync-env.mjs` generated one into each app's `.env.local`. Copy the value from `prostutylab-client/.env.local` into the root `.env` and into **both** Vercel projects |
| `CRON_SECRET` | protects `/api/cron/email` | same: root `.env` and the client's Vercel project |
| `NEXT_PUBLIC_SITE_URL` | canonical URLs, sitemap, auth redirects | currently defaults to `http://localhost:3000`; set the production domain before deploying |
| `NEXT_PUBLIC_ADMIN_URL` | admin invite and password-reset links | defaults to `http://localhost:3001` |
| `SUPABASE_PROJECT_REF` | optional | derived from `SUPABASE_URL` if absent |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | Search Console / Bing | optional |

After changing the root `.env`, run `node scripts/sync-env.mjs` (it also runs automatically on `npm run dev` / `build`).

## 3. Email (SMTP) and Supabase Auth

`node scripts/configure-auth.mjs` has already pushed your SMTP, the Bengali templates, password rules and redirect URLs to Supabase Auth. Re-run it when:
- you change SMTP credentials, templates (`node scripts/build-templates.mjs` then configure), or domains.

Checks to do by hand:
1. Sign up on the client with a real inbox. The email must come from your `SMTP_FROM` address, in Bengali, and the button must land on `/auth/confirm` and log you in.
2. Test "Forgot password" on both apps.
3. **Gmail**: `SMTP_PASS` must be an *app password* (2-step verification on). Gmail allows only a few hundred emails per day. Results-published emails are throttled in the outbox, but before launch move to a transactional provider (Brevo, Resend, Amazon SES) and update the `SMTP_*` variables.
4. Supabase also rate-limits sign-ups and emails per hour; adjust under Authentication → Rate Limits if needed.
5. Set the production **Site URL** and redirect URLs by updating `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_ADMIN_URL` and re-running `configure-auth.mjs`.

### If you ever need to do it in the dashboard instead of the script
Authentication → Emails → SMTP Settings (host, port, user, password, sender); Email Templates (paste the HTML from `supabase/templates/*.html`, subjects from `subjects.json`); URL Configuration (Site URL and the redirect list printed by `configure-auth.mjs --dry-run`).

## 4. Scheduled jobs

- **Database jobs** (`pg_cron`, already scheduled): finalise expired attempts (every minute), expire grants / queue "subscription ending" emails (hourly), queue exam reminders (every 10 minutes).
- **Email sender** (`/api/cron/email`): `prostutylab-client/vercel.json` runs it once a day (Vercel Hobby limit). For a minute-by-minute sender after deploying, run this once in the Supabase SQL editor (replace the URL and secret):
  ```sql
  select public.schedule_email_cron('https://YOUR-DOMAIN/api/cron/email', 'YOUR_CRON_SECRET');
  ```
  or upgrade Vercel and change the schedule in `vercel.json`.

## 5. Business content you must set (placeholders are seeded)

In the admin panel:
- **Settings**: bKash payment instructions (Bengali), support email/phone, social links, default WhatsApp community link. The admin WhatsApp number was seeded from `NEXT_PUBLIC_ADMIN_WHATSAPP`.
- **Plans & pricing**: the monthly subscription price is a placeholder (৳২৯৯). Batch prices are placeholders too (৳৯৯৯ / ৳৭৯৯ / ৳৪৯৯ …).
- **Batches**: add each batch's WhatsApp community link, real banner images, real instructors (only a placeholder "ProstutyLab Academic Team" exists).
- **Legal pages** (`/privacy`, `/terms`, `/refund-policy`): the text is a sensible plain-language draft. Have it reviewed against your actual policies before launch; the refund policy in particular is a business decision.
- **Prep hubs**: the exam-pattern boxes are intentionally empty. Fill them only from official circulars.
- **Questions**: all 180 seeded questions are `needs_review` and original (`seed_ai`). Review and approve them, then switch on *Settings → Serve only approved questions*.

## 6. Supabase project settings

- Enable **backups / PITR** (Project Settings → Database → Backups) before launch.
- Consider a read replica or compute upgrade before a big exam day: a few thousand students starting together means bursts of `save_answer`. The app already uses the pooled connection for traffic.
- Storage buckets (`public-assets`, `question-media`, `solution-media`, `avatars`) and policies were created by migration `0002`.

## 7. Images

`GEMINI_API_KEY` is in `.env`. If the free tier rejects image generation, banners/covers fall back to the built-in SVG pattern, and `docs/image-prompts.md` lists ready prompts. Generate images with your preferred tool and upload them from the admin (Batch → Details → Banner).

## 8. Deployment

See `docs/DEPLOYMENT.md` (two Vercel projects, env var names, auth URLs, cron, pre-launch checklist).

## 9. Chapter lists

The seeded chapter names follow the NCTB syllabus as far as could be verified online; **chapter numbers were intentionally left out**. Compare names and order with the current NCTB books (Admin → Taxonomy) before launch.
