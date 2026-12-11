# GroupGrow

India-first Telegram and WhatsApp community discovery platform.

## Scope

- Telegram and WhatsApp groups/channels
- India-first audience, public browsing, free listings
- Supabase database and Cloudflare Workers deployment

## Tech stack

- Next.js App Router, React and TypeScript
- Tailwind CSS v4
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`)
- Zod server-side submission validation
- OpenNext Cloudflare adapter

## Local setup

1. Install Node.js 22.12 or later.
2. Copy `.env.example` to `.env.local` and set the required values.
3. Install locked dependencies with `npm ci`.
4. Run `npm run dev` and open http://localhost:3000.

## Environment variables

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable/anon key.
- `NEXT_PUBLIC_APP_URL` — canonical app URL for metadata and sitemap.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only submission credential; never expose it client-side or use a `NEXT_PUBLIC_*` name.

## Implemented

- Responsive landing, live Explore and community detail pages.
- Homepage conversion messaging highlights free submission, and the newest approved listings appear first.
- Data-backed category landing pages provide category-specific titles/descriptions, platform links, breadcrumbs, and search indexing only when approved listings exist.
- Listing pages include a generated social preview and native share with clipboard fallback; share links carry a referral identifier.
- First-party growth events record page views, organic/referral sources, listing visits, join/share clicks, and submission starts/completions. Random browser IDs expire after 30 days and are hashed before storage; IP addresses are not stored.
- A “most-clicked join links” section appears only when real, recent click data exists. Clicks are not represented as completed joins or member counts.
- Homepage, search, category filters, and pagination use approved, active Supabase listings.
- Database failures are shown as errors; sample listings are not used as fallback.
- Detail pages only link to HTTPS invite URLs on the corresponding platform.
- Submission detects Telegram and WhatsApp invite domains, fetches bounded public preview metadata where available, checks duplicate links, and allows manual edits before submit.
- Metadata lookups use fixed HTTPS platform hosts, a timeout, response-size limits, redirect refusal, short-lived caching, and Cloudflare IP rate limiting. No user sessions or private groups are accessed.
- Submission API validates input, limits request size, applies Cloudflare IP rate limiting, rejects duplicate invite links, and creates pending/unverified listings only.
- Explore supports platform, group/channel, category, language, verification, recent, and alphabetical filters.
- Approved listing pages distinguish verified status from approval and accept rate-limited broken-link reports.
- Dynamic sitemap lists approved live communities and populated categories; Open Graph/Twitter previews use a generated branded image.
- GitHub Actions runs clean install, typecheck, lint, tests, production build, and a Cloudflare dry-run on pull requests and feature branches. A verified push to `main` then deploys the Worker and checks the active deployment and production URL.

## Remaining product work

- Owner authentication and dashboard; the app currently has no account system.
- Moderator UI and approval/rejection workflow. Moderation must currently happen through an authorized Supabase admin workflow.
- Metadata may be unavailable for private or platform-restricted links; submitters can enter details manually. Public member counts are not displayed unless a reliable source is added.
- Logo upload/storage, tag search, debounced search, and related-community sections have not been implemented.
- Apply `supabase/migrations/0002_growth_events.sql` before enabling growth-event collection or real-activity trending; the migration is committed but is not applied automatically.
- Apply Supabase migrations through the authorized project workflow before deploying this commit; no production database changes are performed by the app build.
- Configure the Supabase environment values and server-only service-role secret before accepting submissions.
- Configure the `SUBMISSION_LIMITER` Worker binding in the target Cloudflare environment.
- Configure the `GROWTH_LIMITER` Worker binding when deploying the analytics endpoint.

## Checks and scripts

- `npm run dev` — Next.js development server.
- `npm ci` — clean, lockfile-based install.
- `npm run typecheck` — TypeScript.
- `npm run lint` — ESLint.
- `npm test` — unit tests.
- `npm run build` — Next.js production build.
- `npm run cloudflare:build` — OpenNext Worker build (after the Next.js build).
- `npm run cloudflare:dry-run` — validate the generated Worker without deploying.
- `npm run preview` — build and run in the local Cloudflare Workers runtime.
- `npm run deploy` — deploys to Cloudflare; requires explicit authorization.

## Cloudflare deployment

1. Use Node.js 22.12 or later and run `npm ci`.
2. Supply the three `NEXT_PUBLIC_*` values at build/runtime as appropriate.
3. Add `SUPABASE_SERVICE_ROLE_KEY` as a Cloudflare Worker secret. Never commit credentials or put the service-role key in source control.
4. Verify bindings and secrets, then test with `npm run preview`.
5. Configure the GitHub `production` environment with the `CLOUDFLARE_API_TOKEN` secret and the `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` variables.
6. Pull requests and feature branches only verify. After verification passes on `main`, the deploy job runs `npm run deploy` with `--keep-vars`, verifies the active Worker version, and smoke-tests `NEXT_PUBLIC_APP_URL`.
7. Do not run `npm run deploy` manually without deployment authorization.
