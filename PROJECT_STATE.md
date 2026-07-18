# Project State

- Last updated: 2026-07-18
- Current phase: Version 1.0 post-merge validation and deployment preparation
- Current branch: `codex/feature/interactive-maps`
- Latest relevant changes: interactive MapLibre/OpenFreeMap implementation; `76f35b8` hosted demo seed; `aaade2e` RLS administrator-helper permission fix; PR #12 merged `release/v1.0.0`

## Delivered capabilities

- Locale-prefixed English, Dari, and Pashto Next.js routes with RTL support.
- Database-backed public hotel/attraction discovery, search, filters, signed images, maps, metadata, and sitemap/robots.
- Request-to-book stays, account history, favorites, completed-stay reviews, contact inquiries, and notification outbox.
- Protected administrator listing, image, availability, booking, and inquiry workflows.
- Supabase RLS, private image buckets, upload constraints, booking invariants/rate limit, CI, and response security headers.
- A SQL Editor-safe medium demo seed at `supabase/hosted-demo-seed.sql` covers catalog, valid coordinates for every demo map, amenities, availability, booking states, favorites, reviews, inquiries, and non-deliverable notification history without creating Auth users or Storage objects.
- On-demand MapLibre detail maps use the free OpenFreeMap Positron style with localized controls, visible attribution, outage fallbacks, and an administrator coordinate picker. The style URL is configurable and no geocoding, routing, account, or API key is used.

## Production configuration

- Vercel requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Production and Preview. Canonical URLs use `NEXT_PUBLIC_SITE_URL` when configured, otherwise the Vercel-generated production URL.
- Supabase holds database migrations, Auth callback allow-list, private storage buckets, and all notification function secrets.
- `dispatch-notifications` uses a trusted scheduler bearer secret because its gateway JWT check is disabled by `supabase/config.toml`.
- `supabase/seed.sql` is local-only. A normal `supabase db push` does not include it.

## Validation status

- Production anonymous catalog reads reproduced `42501: permission denied for function is_administrator`; migration `20260717000800` restores only the helper execute privilege required by RLS and keeps the private schema inaccessible.
- Source audit confirmed ordered migrations, private image buckets, callback route `/auth/callback`, OpenStreetMap CSP allowance, and generated robots/sitemap routes.
- Restored the Supabase database contract's required `Relationships` shape so the locked client no longer infers queried table rows as `never` during the Vercel build typecheck.
- The Next.js TypeScript project excludes the separately validated Deno Edge Function.
- A focused TypeScript 5.9.3 check against Supabase 2.110.6 passed for the favorites query after explicit per-table relationships were added; configuration JSON, TypeScript configuration loading, SEO transpilation, and `git diff --check` also passed.
- Supabase 2.110.6 queries that switch between hotels and attractions now keep literal table/foreign-key pairs in narrowed branches across administrator and catalog reads and writes.
- Full TypeScript, focused ESLint, all 16 unit/component tests, and a clean Next.js webpack production build passed with placeholder public values; compilation, TypeScript, all 57 generated pages, and trace collection completed.
- Interactive-map validation passed full TypeScript, ESLint with one pre-existing warning, all 27 Vitest tests, focused formatting, `git diff --check`, and a webpack production build of all 57 pages. MapLibre remains in an activation-only JavaScript chunk. Playwright could not launch because the Chromium download timed out; the seeded map scenario also requires `E2E_HOTEL_SLUG`.
- pnpm 11 CI uses `pnpm-workspace.yaml` to allow only the reviewed native dependency install scripts required by the locked dependency graph.
- Turbopack now uses the repository directory explicitly as its filesystem root. The local development script uses Next.js Webpack mode because this workstation's linked Next package still fails Turbopack module resolution from `src/app`; production builds remain unchanged.
- The development CSP permits `unsafe-eval` only for Webpack Fast Refresh. Production CSP remains free of `unsafe-eval`; the legacy `/dashboard` URL redirects to localized administrator sign-in/access at `/en/admin`.
- Current workstation has Node.js 24, pnpm 11, and no Supabase CLI. Dependencies required manual cache recovery because pnpm's Next.js download timed out; Node 22 plus a normal frozen install and Vercel's Turbopack deployment are still required for final release evidence.
- Phone OTP is hidden by default and requires explicit production configuration after provider acceptance testing.
- OpenFreeMap is a free external best-effort dependency without an SLA. Map outages do not block listing content or administrator coordinate entry; Dari/Pashto map labels use a locally served RTL shaping asset prepared before development and production builds.
- Release PR #12 was merged to `main`; no tag was created because the required Node 22, Supabase, browser, and production validation evidence is still missing.
- Vercel reached successful compilation for commit `e4fdc7d` but failed its TypeScript phase on a dynamic administrator image table/foreign-key pair. The local fix and later deployment corrections have not yet been observed in a successful Vercel build. No production migration, DNS, Resend, or scheduler setup was performed in this thread.

## Remaining owner actions

- Complete the production Supabase setup and Vercel environment values/redirect URLs, redeploy current `main`, deploy migrations and the Edge Function, and configure DNS/HTTPS and a trusted scheduler.
- Verify a Resend sender domain, backups/restores, the production auth flow, and real email delivery.
- Replace sample visual media with licensed photography and have Dari/Pashto copy reviewed by native speakers.

## Next step

Apply migration `20260717000800` to production, verify anonymous hotel and attraction reads no longer return `42501`, then check `/en`, `/robots.txt`, and `/sitemap.xml` before continuing the release checklist.
