# ProstutyLab (প্রস্তুতি ল্যাব)

Bengali-first MCQ exam and quiz platform. Two Next.js apps share one Supabase project.

```
prostutylab-client/   public site + student app   http://localhost:3000
prostutylab-admin/    admin panel                 http://localhost:3001
shared/               code used by both (synced into each app's src/shared)
supabase/             migrations, seed data, auth email templates
scripts/              migrate, seed, gen-types, configure-auth, make-admin, tests
docs/                 PROGRESS, DECISIONS, SETUP_MANUAL_STEPS, DEPLOYMENT, image-prompts
```

## Run locally

```bash
npm install                                  # root scripts
(cd prostutylab-client && npm install) && (cd prostutylab-admin && npm install)
node scripts/sync-env.mjs                    # writes each app's .env.local from the root .env
node scripts/migrate.mjs                     # apply migrations (once)
npm run seed                                 # launch content (idempotent)
cd prostutylab-client && npm run dev         # :3000
cd prostutylab-admin  && npm run dev         # :3001
node scripts/make-admin.mjs you@example.com  # after you register on the client
```

## Checks

```bash
npm test                    # unit tests (shared helpers)
npm run test:rls            # security checks against the live DB (throw-away users)
npm run test:flows          # purchase -> fulfil -> exam -> publish flow
npm run validate-questions  # seed question validator
# end-to-end (needs the apps running: npm run build && npm run start in each)
cd prostutylab-client && npm run test:e2e
cd prostutylab-admin  && npx playwright test
```

Read `docs/SETUP_MANUAL_STEPS.md` for what only you can do (SMTP check, prices, WhatsApp links, legal review, domains).
