# GroupGrow

India-first Telegram and WhatsApp community discovery platform.

## Confirmed MVP scope
- Telegram and WhatsApp groups/channels
- India-first audience
- Free listings and free submissions
- Public browsing without mandatory login
- Premium dark visual direction
- Supabase database and Cloudflare deployment target

## Tech stack
- Next.js (App Router) + React + TypeScript
- Tailwind CSS v4
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`)
- Zod (validation-ready; backend workflow not fully wired yet)

## Local setup
1. Install Node.js 22 LTS.
2. Copy `.env.example` to `.env.local` and fill in values.
3. Install dependencies: `npm install`
4. Run dev server: `npm run dev`
5. Open http://localhost:3000

## Environment variables
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL (public)
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` - Supabase publishable/anon key (public)
- `NEXT_PUBLIC_APP_URL` - canonical app URL (used for metadata/sitemap)
- `SUPABASE_SERVICE_ROLE_KEY` - server-only secret (never expose client-side)

## Current status
This repository contains the discovery UI and a core Supabase schema draft.

Implemented now:
- Responsive landing, explore, and submit pages
- Explore page reads approved communities from Supabase when configured
- Safe fallback to sample listings when live data is unavailable (local preview resilience)
- Basic SEO metadata, sitemap, robots

Not production-ready yet (requires backend/workflow work):
- Secure community submission API + validation + duplicate/spam protection
- Authentication and owner dashboard
- Moderation workflow (approve/reject) and admin controls
- RLS policy hardening for writes and role-based access
- Analytics ingestion (views/clicks) with privacy-safe aggregation
- Image/logo storage (R2/Supabase Storage) and sanitization
- Automated tests and deployment verification on Cloudflare

## Scripts
- `npm run dev` - start local dev server
- `npm run build` - production build
- `npm run start` - run production server
- `npm run lint` - ESLint
- `npm run typecheck` - TypeScript type check

## Deployment
Configure Cloudflare deployment after verifying the selected Next.js/OpenNext versions against the current Cloudflare compatibility matrix. Do not deploy without explicit approval.
