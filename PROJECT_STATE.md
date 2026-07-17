# Project State

- Last updated: 2026-07-17
- Current phase: Version 1.0 post-merge validation and deployment preparation
- Current branch: `main`
- Latest relevant commits: `1c36495` TypeScript config fix; `1acccc9` Vercel URL fallback; `e4fdc7d` explicit Supabase relationships; `84d6838` initial inference fix; PR #12 merged `release/v1.0.0`

## Delivered capabilities

- Locale-prefixed English, Dari, and Pashto Next.js routes with RTL support.
- Database-backed public hotel/attraction discovery, search, filters, signed images, maps, metadata, and sitemap/robots.
- Request-to-book stays, account history, favorites, completed-stay reviews, contact inquiries, and notification outbox.
- Protected administrator listing, image, availability, booking, and inquiry workflows.
- Supabase RLS, private image buckets, upload constraints, booking invariants/rate limit, CI, and response security headers.

## Production configuration

- Vercel requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Production and Preview. Canonical URLs use `NEXT_PUBLIC_SITE_URL` when configured, otherwise the Vercel-generated production URL.
- Supabase holds database migrations, Auth callback allow-list, private storage buckets, and all notification function secrets.
- `dispatch-notifications` uses a trusted scheduler bearer secret because its gateway JWT check is disabled by `supabase/config.toml`.
- `supabase/seed.sql` is local-only. A normal `supabase db push` does not include it.

## Validation status

- Source audit confirmed ordered migrations, private image buckets, callback route `/auth/callback`, OpenStreetMap CSP allowance, and generated robots/sitemap routes.
- Restored the Supabase database contract's required `Relationships` shape so the locked client no longer infers queried table rows as `never` during the Vercel build typecheck.
- The Next.js TypeScript project excludes the separately validated Deno Edge Function.
- A focused TypeScript 5.9.3 check against Supabase 2.110.6 passed for the favorites query after explicit per-table relationships were added; configuration JSON, TypeScript configuration loading, SEO transpilation, and `git diff --check` also passed.
- pnpm 11 CI uses `pnpm-workspace.yaml` to allow only the reviewed native dependency install scripts required by the locked dependency graph.
- Current workstation has Node.js 24.18.0, pnpm 11.9.0, an incomplete dependency install, and no Supabase CLI. Full local typecheck timed out, and the production-build attempt was blocked by dependency-download timeouts; Node 22 plus `pnpm install --frozen-lockfile` is still required for release evidence.
- Phone OTP is hidden by default and requires explicit production configuration after provider acceptance testing.
- Release PR #12 was merged to `main`; no tag was created because the required Node 22, Supabase, browser, and production validation evidence is still missing.
- Vercel reached successful compilation for commit `84d6838` but failed its TypeScript phase on the former relationship shim. The corrective commits are on `origin/main`, but no later successful Vercel build has been recorded here. No production migration, DNS, Resend, or scheduler setup was performed in this thread.

## Remaining owner actions

- Complete the production Supabase setup and Vercel environment values/redirect URLs, redeploy current `main`, deploy migrations and the Edge Function, and configure DNS/HTTPS and a trusted scheduler.
- Verify a Resend sender domain, backups/restores, the production auth flow, and real email delivery.
- Replace sample visual media with licensed photography and have Dari/Pashto copy reviewed by native speakers.

## Next step

Restore Node 22 and the Supabase CLI, complete release remediation coverage, then follow `docs/PROJECT_GUIDE.md` through a Preview deployment before production release.
