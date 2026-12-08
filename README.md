# GroupGrow

India-first Telegram and WhatsApp community discovery platform.

## Confirmed MVP scope
- Telegram and WhatsApp groups/channels
- India-first audience
- Free listings and free submissions
- Public browsing without mandatory login
- Premium dark visual direction based on the supplied reference
- Supabase database and Cloudflare deployment target

## Run locally
1. Install Node.js 22 LTS.
2. Copy `.env.example` to `.env.local` and fill in Supabase values when backend integration is configured.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open http://localhost:3000.

## Current starter status
This repository starter contains the initial responsive discovery UI and a core SQL schema draft. It is not yet production-ready: authentication, moderation APIs, secure submission workflow, RLS policy hardening, analytics ingestion, R2 uploads, automated tests and Cloudflare deployment must be implemented and verified before launch.

## Deploy
Cloudflare Workers deployment should be configured after verifying the selected Next.js/OpenNext versions against the current Cloudflare compatibility matrix.
