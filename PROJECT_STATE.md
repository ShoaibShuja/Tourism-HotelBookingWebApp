# Project State

- Last updated: 2026-07-17
- Current phase: Supabase foundation implemented, awaiting local database validation
- Current branch: `feature/supabase-foundation`
- Latest relevant commit: `ba9549f` test(ui): add public experience checks

## Current capabilities

- Next.js 16 App Router foundation organized under `src/`.
- Locale-prefixed English, Dari, and Pashto routes with LTR/RTL document direction.
- Public, auth, account, and admin placeholder route groups with shared header/footer and state boundaries.
- Initial Supabase client, environment, testing, Playwright, formatting, and shadcn configuration.
- Static localized public discovery MVP: homepage, listings, listing details, contact, auth, account, admin, and state views backed by typed fixtures.
- Supabase catalog repository with a five-minute public cache; it uses static fixtures only when local public Supabase configuration is absent.
- Responsive navigation, locale switching, filters, gallery interaction, request-to-book presentation, semantic visual tokens, and reusable UI state components.

## Important decisions

- Product scope and exclusions are defined in `AGENTS.md`.
- pnpm is the approved package manager for this repository.
- Target locales are English (`en`), Dari (`fa`), and Pashto (`ps`); `fa` and `ps` are RTL.
- Booking is request-to-book only, paid at the property.

## Database migration state

- Ordered Supabase migrations, RLS policies, private listing image buckets, seed scaffolding, and typed database contract now exist. Apply them only through a local Supabase project or reviewed remote migration workflow. Public pages use live catalog queries when public Supabase variables are configured and typed fixtures otherwise.

## Required environment variables

- None are configured at bootstrap.
- Before Supabase work: public Supabase URL and publishable/anon key; server-only Supabase service credentials only where strictly required.
- Before email work: Resend API key or Supabase SMTP configuration.
- Before map work: provider token only if the selected embed requires one.

## Validation status

- Previously passed locally: `npm run lint`, `npm run typecheck`, and `node node_modules/vitest/vitest.mjs run` (1 test).
- Route smoke check passed: `GET /` returns `307` to `/en`; `GET /en` returns `200` under `npm run dev`.
- Current validation is blocked: the checked-in `node_modules` lacks TypeScript/Vitest/Next executables, `pnpm typecheck` could not complete, and the installed Node.js 24 runtime cannot load next-intl's native SWC plugin for production build/browser E2E. Use Node.js 22 and `pnpm install --frozen-lockfile` before rerunning the full suite and visual review. JSON parsing and `git diff --check` passed after the Supabase implementation.
- The package manifest configures the target pnpm commands: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, and `pnpm build`.

## Known issues and deferred work

- Local Supabase CLI/database execution, real maps, approved listing photography, CI, deployment, administrator management screens, booking/review/contact form actions, and email notifications remain deferred.
- Fixture visual media is deliberately an accessible sample treatment after local editorial image generation did not return an asset in this environment. Replace it with licensed local photography before launch.
- The custom not-found page has a missing `States.returnHome` translation key; this does not affect valid routes but should be corrected before release.
- Local production build requires Node.js 22. The current workstation Node.js 24 runtime cannot load next-intl's native SWC plugin.

## Recommended next step

Install the pinned pnpm dependency graph under Node.js 22, complete UI validation and visual review, then integrate the database-security milestone behind the static discovery interfaces.
