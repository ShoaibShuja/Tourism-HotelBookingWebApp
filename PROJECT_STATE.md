# Project State

- Last updated: 2026-07-16
- Current phase: Repository bootstrap in progress
- Current branch: `chore/project-bootstrap` from `develop`
- Latest relevant commit: `3cc5805` chore: establish develop branch

## Current capabilities

- Next.js 16 App Router foundation organized under `src/`.
- Locale-prefixed English, Dari, and Pashto routes with LTR/RTL document direction.
- Public, auth, account, and admin placeholder route groups with shared header/footer and state boundaries.
- Initial Supabase client, environment, testing, Playwright, formatting, and shadcn configuration.

## Important decisions

- Product scope and exclusions are defined in `AGENTS.md`.
- pnpm is the approved package manager for this repository.
- Target locales are English (`en`), Dari (`fa`), and Pashto (`ps`); `fa` and `ps` are RTL.
- Booking is request-to-book only, paid at the property.

## Database migration state

- No Supabase project, migrations, RLS policies, or storage buckets exist yet. `src/lib/supabase/database.types.ts` is a generated-types placeholder.

## Required environment variables

- None are configured at bootstrap.
- Before Supabase work: public Supabase URL and publishable/anon key; server-only Supabase service credentials only where strictly required.
- Before email work: Resend API key or Supabase SMTP configuration.
- Before map work: provider token only if the selected embed requires one.

## Validation status

- Passed locally: `npm run lint`, `npm run typecheck`, and `node node_modules/vitest/vitest.mjs run` (1 test).
- Blocked locally: Next.js production build and browser E2E require Node.js 22; the installed Node.js 24 runtime cannot load next-intl's native SWC plugin.
- The package manifest configures the target pnpm commands: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, and `pnpm build`.

## Known issues and deferred work

- Supabase migration/RLS work, authentication flows, CI, deployment, and all product features remain deferred.
- Local production build requires Node.js 22. The current workstation Node.js 24 runtime cannot load next-intl's native SWC plugin.

## Recommended next step

Install the pinned pnpm dependency graph, complete validation, then begin the database-security milestone from `develop`.
