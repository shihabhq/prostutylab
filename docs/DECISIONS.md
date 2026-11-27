# Decisions log

Choices where the spec was silent, ambiguous, or where the installed library differs from it.

## Framework
- **Next.js 16.4 without `cacheComponents`.** The scaffold enabled the experimental `cacheComponents` / `partialPrefetching` flags. They change how every data fetch must be wrapped in Suspense, so they were switched off. Public pages use classic ISR: data comes from a cookie-free Supabase client wrapped in `unstable_cache` with tags, pages export `revalidate` and `generateStaticParams() { return [] }` so dynamic routes are cached after the first hit. Tag invalidation uses `revalidateTag(tag, "max")` (stale-while-revalidate), as the 16.x docs require a profile argument.
- **No cookies on public pages.** The header's login state is a tiny client island (`AuthNav`), the member view of a batch / exam is a client island that calls RPCs. That keeps `/`, `/batches/*`, `/quiz/*` etc. static.
- **`proxy.ts`** only matches protected and auth routes, so public pages never pay for a session refresh. Slug redirects (`slug_redirects`) are applied inside the dynamic pages (`notFoundOrMoved`) with a 308, not in the proxy.
- **shadcn/ui**: the CLI is interactive and needs network scaffolding, so equivalent primitives (`Button`, `Card`, `Badge`, `Dialog` on native `<dialog>`, toasts) were written by hand with `class-variance-authority` and the brand tokens. They can be replaced by shadcn components one by one.
- **Forms**: auth/profile forms use Server Actions + Zod (`useActionState`) with server-side field errors; the admin uses controlled forms driven by field definitions (`lib/resources.ts`). React Hook Form is installed but not required by the flows that were built.
- **Shared code**: `/shared` is copied into both apps by `scripts/sync-shared.mjs`; the generated `src/shared` folders **are committed** so a Vercel build with the app folder as root directory does not need the repo root. `predev`/`prebuild` re-sync when the root scripts exist.

## Accessibility / design tokens
- The specified `brand-600` (#079455) is only ~3.9:1 against white, below WCAG AA for body text. Primary buttons therefore use `brand-700` (#067647, ~5.7:1) with white text and `brand-800` on hover; `brand-600` is reserved for large text, icons and borders. Added `accent-700` (#B54708, ~5.4:1) for small amber text because `accent-600` is ~3.5:1.

## Database
- **Servable questions.** The spec says the custom quiz builder uses `approved` questions, but all seeded questions must stay `needs_review`. A SQL function `question_servable(review_status)` serves `approved` always and `needs_review` unless the setting `require_approved_questions` is `true`. Drafts are never served. Flip the setting once the bank is reviewed.
- **Exam deadline** = `least(started_at + duration, exams.ends_at)` as specified; so `ends_at` is a hard end. `allow_late_start = false` means a student must start within 5 minutes of `starts_at`.
- **Practice on a finished exam** (`available_as_practice_after_results`) creates a normal `practice` attempt with `scope.exam_id`, so the one-attempt-per-exam unique index is untouched.
- **Custom quiz limits** for non-subscribers: at most 10 questions and 3 quizzes per day (rate-limit table).
- **Enum casts**: `grant_enrollment` was fixed by migration `0010` after the flow test caught a text→enum cast error. Migrations stay append-only.
- **Views for public data**: `public_batches` (no WhatsApp link), `exams_with_state` (derived state + question count, never questions), `public_sample_questions/options`. They are owned by `postgres` and filter inside; base tables stay staff-only.
- **pg_trgm** lives in the `extensions` schema so revoking `execute` on `public` functions does not break similarity search.
- **Email delivery**: all mail goes through `email_outbox`; reminders and "subscription ending" are produced by `pg_cron` jobs; the sender is the client route `/api/cron/email` (batches of 20, exponential backoff, 5 attempts). The route uses the secret key because an outbox worker has no user session — the one documented use besides signing private solution images (after an RPC authorised the viewer).
- **Rate limiting**: purchase requests (5 open, 10/hour) and custom quizzes are enforced in SQL. Sign-up and password-reset limits rely on Supabase Auth's built-in rate limits (Authentication → Rate Limits).

## Content and SEO
- Seeded chapter lists omit chapter numbers because online verification was only partial (see SETUP_MANUAL_STEPS §9). Nothing about specific university circulars, marks or dates is asserted; hub and batch pages say to check the official circular.
- Hub, chapter and topic pages with no questions and no practice sets are `noindex` and left out of the sitemap.
- Question-bank pagination: page 1 is the canonical URL; `/…/2`, `/…/3` are `noindex, follow`.
- JSON-LD `Quiz` includes `acceptedAnswer` only on public-sample pages.
- OG images: static branded default (`og-default.png`) and uploaded batch images. Dynamic `next/og` was not used, to avoid Bengali conjunct shaping problems in Satori.

## Admin
- Moderators only reach content areas (question bank, taxonomy, practice sets, blog, prep hubs); everything about money, exams, batches, users, settings and the audit log needs `admin`; role changes need `super_admin`. Each server action calls `assertStaff(min)` and the database enforces the same through RLS and RPC checks.
- Rich text is stored as Tiptap JSON plus HTML generated by a whitelist serializer (`shared/rich.ts`), KaTeX pre-rendered, then passed through `sanitize-html` on the server.
- Admin invite and password-reset emails use `{{ .RedirectTo }}` in the Supabase templates, so links land on the admin domain; student emails use `{{ .SiteURL }}`.

## Testing
- `scripts/test-rls.mjs` (45 checks) and `scripts/test-flows.mjs` (39 checks) exercise the real database through the public API with throw-away users. Vitest covers the shared helpers. Browser end-to-end specs live in `prostutylab-client/e2e` (Playwright).
