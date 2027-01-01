# Progress

Last updated at the end of the first full build. Legend: ✅ done and verified · ⚠️ done, needs owner input or review · ⏳ not done.

## Phase 0: Foundation ✅
- [x] Git repo, `.gitignore` (all `.env*` except `.env.example`), `.env.example` (names only)
- [x] Two Next.js 16 apps (TypeScript strict, Tailwind v4 tokens, App Router, `src/`), brand fonts (Anek Bangla, Hind Siliguri)
- [x] `/shared` + `sync-shared`, `sync-env` (maps your env names to the expected ones), `gen-types`, `migrate`
- [x] Supabase helpers (`server`, `client`, `public`, `admin` with `server-only`), `proxy.ts` in both apps

## Phase 1: Database ✅
- [x] 11 append-only migrations: schema, enums, indexes, triggers, access functions, RPCs, RLS, storage buckets, `pg_cron` jobs
- [x] Types generated; `scripts/test-rls.mjs` (45 checks) and `scripts/test-flows.mjs` (39 checks) pass against the live project
- [x] Two real bugs found by those tests and fixed in migrations 10 and 11 (enum cast in `grant_enrollment`; `service_role` table grants)

## Phase 2: Brand and design system ✅
- [x] Hand-written SVG mark; wordmarks outlined to paths with HarfBuzz (Bengali conjuncts verified); favicon set, maskable icon, default OG image, brand pattern
- [x] UI primitives with accessible contrast choices (see DECISIONS)
- [ ] ⏳ Hidden `/design` showcase page was not built (components are exercised on real pages instead)

## Phase 3: Client public site + SEO ✅
- [x] Home, batches, batch (public + member island), exam page, merit list, batch leaderboard, quiz hubs (subject/chapter/topic), question bank (paginated), prep hubs, leaderboard, pricing, blog, instructors, about/contact/faq/privacy/terms/refund, search, 404/error
- [x] Metadata + canonical on every route, JSON-LD (Organization, WebSite, Breadcrumb, Course, Quiz, Article, FAQ), 7 split sitemaps, robots, manifest, `llms.txt`, noindex rules, slug redirects (308)
- [x] Revalidation endpoint and tag scheme

## Phase 4: Auth and student area ✅
- [x] Bengali auth email templates; `configure-auth.mjs` applied (custom SMTP, templates, URLs, password rules)
- [x] Register / login / confirm / reset / profile, dashboard (batches, subscription, next exams, results, weak topics, notifications), pricing modal + WhatsApp purchase flow, purchase request page
- [x] SMTP credentials verified (login accepted)
- [ ] ⚠️ A real signup email round trip was **not** performed (it would email your inbox and create an account). Please sign up once and check the mail (SETUP_MANUAL_STEPS §3)

## Phase 5: Exam and quiz engine ✅
- [x] Runner (timer synced to server clock, palette, list/card modes, swipe, offline-safe queue + localStorage, auto-submit, tab-switch counter, no text selection), results review, custom quiz builder, exam results after publish, merit lists, leaderboards, topic stats

## Phase 6: Admin app ✅
- [x] Role-guarded shell; dashboard KPIs + charts; purchase requests with fulfilment; users + detail with grants; batches (8 tabs, CSV export, bulk grant, SEO preview); exams (settings, picker with drag ordering, inline question creation, validation, live monitor, report, publish/unpublish, merit CSV/print, answer sheets, void); question bank (Tiptap editor with KaTeX, images, preview, shortcuts, duplicates, bulk actions, regrade, CSV/XLSX import, coverage); taxonomy tree with drag ordering; practice sets; plans; leaderboards; content (posts, prep hubs, announcements, instructors, redirects); waitlist; outbox; settings; admins + invites; audit log
- [x] Every server action re-checks the role; admin changes ping the client's revalidate endpoint

## Phase 7: Emails and scheduled jobs ✅
- [x] React Email templates (welcome, request received, enrollment, subscription activated/ending, exam reminder, results, waitlist launch), outbox worker with throttling/backoff, `pg_cron` reminders and expiry
- [x] Worker route tested (auth, claim, failure handling). A real delivery to an inbox was not sent from this session

## Phase 8: Content and assets ⚠️
- [x] Question bank: **30,820** questions over 100 topics, every one with a Bengali explanation, 1,007 public samples. 29,150 are distinct past admission questions in 282 files (`supabase/seed/past/*.txt`, labelled with university and year). The rest are original. All are `needs_review`. Validator: `npm run validate-questions`
- [x] 10 batches, including BUET, JU C unit and medical (prices are placeholders)
- [x] Source PDFs (`learning/`, git-ignored) worked through, MP3 GK (both volumes) last. Taken: labelled university admission questions only. Skipped by rule: BCS/job/NU/medical/IBA and unlabelled items, pre-2000 labels, outdated or time-sensitive facts, items with two valid answers or a key that conflicts with fact, passage/figure-dependent items, near-duplicates. Password-protected PDFs were ignored
- [x] Second pass over the books not yet read page by page: Physics-1st Concept 87, Physics-2nd Concept 84, Chemistry-2nd Concept 158, Math-1st Concept 153, Retina Biology-2nd 204, Retina Chemistry-1st 335, Joykoli Organic Chemistry (phone photos) 64. Retina Chemistry-1st Digest (notes only) and Medical-Biology-English (medical textbook) have no labelled admission MCQs. Joykoli Biology Bichitra is password-protected; ICT (1).pdf is unlabelled
- [ ] Model tests whose dates have passed need new dates in the admin (DU science 1, HSC 1, JU A 1)
- [ ] Question bank still needs staff review (`needs_review`) and more volume per subject; use admin bulk import or add generators. Buying a subscription now opens WhatsApp directly (no popup); batches still use the purchase-request modal. Admin → Settings must have the WhatsApp number set.
- [ ] ⚠️ Image generation: the Gemini key is valid but the free tier returns a quota error for image models. Banners use the SVG pattern; prompts are in `docs/image-prompts.md`

## Phase 9: Quality ⚠️
- [x] Vitest: 20 unit tests (scoring, ranking, formatters, access hints, slugs, rich renderer, schemas)
- [x] Playwright: client 18 tests (public SEO, student practice flow, answer-leak check, purchase request; mobile + desktop); admin 4 tests (student denied, request fulfilment end to end, every screen renders, question editor)
- [x] `tsc --noEmit`, ESLint and `next build` clean for both apps
- [ ] ⏳ Lighthouse mobile scores were **not** measured. Targets are in DEPLOYMENT.md
- [ ] ⏳ Full accessibility audit with a screen reader and a load test of an exam start burst
- [x] Deployment guide: `docs/DEPLOYMENT.md`

## Known limitations
- Chapter numbers are not seeded (not fully verifiable online). Check order against current NCTB books.
- `exams.ends_at` is a hard end (per spec); a late starter gets the shorter of duration and remaining window.
- Gmail SMTP has a daily send limit; move to a transactional provider before launch.
- Vercel Hobby cron runs once a day; use `schedule_email_cron` for minute-level email sending.
