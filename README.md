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
- Homepage, search, category filters, and pagination use approved, active Supabase listings.
- Database failures are shown as errors; sample listings are not used as fallback.
- Detail pages only link to HTTPS invite URLs on the corresponding platform.
- Submission detects Telegram and WhatsApp invite domains, fetches bounded public preview metadata where available, checks duplicate links, and allows manual edits before submit.
- Metadata lookups use fixed HTTPS platform hosts, a timeout, response-size limits, redirect refusal, short-lived caching, and Cloudflare IP rate limiting. No user sessions or private groups are accessed.
- Submission API validates input, limits request size, applies Cloudflare IP rate limiting, rejects duplicate invite links, and creates pending/unverified listings only.
- Explore supports platform, group/channel, category, language, verification, recent, and alphabetical filters.
- Approved listing pages distinguish verified status from approval and accept rate-limited broken-link reports.
- Dynamic sitemap lists approved live communities; metadata and robots routes are configured.
- GitHub Actions runs clean install, typecheck, lint, tests, production build, and a Cloudflare dry-run.

## Remaining product work

- Owner authentication and dashboard; the app currently has no account system.
- Moderator UI and approval/rejection workflow. Moderation must currently happen through an authorized Supabase admin workflow.
- Metadata may be unavailable for private or platform-restricted links; submitters can enter details manually. Public member counts are not displayed unless a reliable source is added.
- Logo upload/storage, tag search, debounce search, related-community sections, and curated category SEO pages have not been implemented.
- Privacy-safe analytics ingestion.
- Configure the Supabase environment values and server-only service-role secret before accepting submissions.
- Configure the `SUBMISSION_LIMITER` Worker binding in the target Cloudflare environment.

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
5. `npm run deploy` is intentionally not part of CI and must not be run without deployment authorization.
