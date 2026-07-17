# Project State

- Last updated: 2026-07-17
- Current phase: Production hardening, awaiting Node 22/local Supabase validation
- Current branch: `hardening/production-quality`
- Latest relevant commit: production quality safeguards in progress

## Current capabilities

- Next.js 16 App Router foundation organized under `src/`.
- Locale-prefixed English, Dari, and Pashto routes with LTR/RTL document direction.
- Public, auth, account, and admin placeholder route groups with shared header/footer and state boundaries.
- Initial Supabase client, environment, testing, Playwright, formatting, and shadcn configuration.
- Static localized public discovery MVP: homepage, listings, listing details, contact, auth, account, admin, and state views backed by typed fixtures.
- Supabase catalog repository with typed public queries and no fixture fallback for catalog routes.
- Server-rendered, database-backed hotel and attraction discovery with localized Postgres search, URL filters, stable pagination, signed storage images, detail maps, and localized SEO.
- Responsive navigation, locale switching, filters, gallery interaction, request-to-book presentation, semantic visual tokens, and reusable UI state components.
- Database-enforced favorites, completed-stay reviews, private contact inquiries, and a durable email notification outbox with a Resend Edge Function.
- Protected administrator overview, listing, booking, availability, and inquiry routes with server-side role checks.

## Important decisions

- Product scope and exclusions are defined in `AGENTS.md`.
- pnpm is the approved package manager for this repository.
- Target locales are English (`en`), Dari (`fa`), and Pashto (`ps`); `fa` and `ps` are RTL.
- Booking is request-to-book only, paid at the property.

## Database migration state

- Ordered Supabase migrations, RLS policies, private listing image buckets, seed scaffolding, typed database contract, and public catalog indexes now exist. Apply them only through a local Supabase project or reviewed remote migration workflow. Public discovery requires public Supabase variables and does not fall back to fixtures.

## Required environment variables

- None are configured at bootstrap.
- Before Supabase work: public Supabase URL and publishable/anon key; server-only Supabase service credentials only where strictly required.
- Before email work: Resend API key or Supabase SMTP configuration.
- Public maps use no-key OpenStreetMap embeds. Do not add a provider token unless the map approach changes.

## Validation status

- Previously passed locally: `npm run lint`, `npm run typecheck`, and `node node_modules/vitest/vitest.mjs run` (1 test).
- Route smoke check passed: `GET /` returns `307` to `/en`; `GET /en` returns `200` under `npm run dev`.
- Current validation is blocked: the checked-in `node_modules` lacks working TypeScript/Vitest/Next executables, and the installed Node.js 24 runtime cannot load next-intl's native SWC plugin for production build/browser E2E. Use Node.js 22 and `pnpm install --frozen-lockfile` before rerunning the full suite and visual review. JSON parsing and `git diff --check` passed after the discovery implementation; global `tsc` reports missing local modules, so it is not a meaningful project typecheck.
- The package manifest and checked-in `pnpm-lock.yaml` configure the target pnpm commands: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, and `pnpm build`.

## Known issues and deferred work

- Local Supabase CLI/database execution, approved listing photography, deployment, full image ordering/removal UI, and email dispatch deployment remain deferred.
- The Dari and Pashto discovery copy added in this phase needs native-speaker review before release; database content is displayed only when a translation exists.
- Fixture visual media is deliberately an accessible sample treatment after local editorial image generation did not return an asset in this environment. Replace it with licensed local photography before launch.
- The custom not-found page has a missing `States.returnHome` translation key; this does not affect valid routes but should be corrected before release.
- Local production build requires Node.js 22. The current workstation Node.js 24 runtime cannot load next-intl's native SWC plugin.
- Notification dispatch requires deployed Supabase Edge Function secrets and a trusted scheduler; no email is sent by the web application itself.

## Recommended next step

Install the pinned pnpm dependency graph under Node.js 22, complete UI validation and visual review, then integrate the database-security milestone behind the static discovery interfaces.
