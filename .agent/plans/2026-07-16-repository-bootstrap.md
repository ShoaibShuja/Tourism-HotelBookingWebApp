# Repository Bootstrap

## Goal

Establish a locale-aware Next.js foundation and developer tooling for the Afghan Tourism and Hotel Booking System.

## Scope

- pnpm, strict TypeScript, Tailwind, shadcn, next-intl, Supabase client, form validation, tests, and Playwright.
- Locale route groups and shared state boundaries only. No business features, schema, RLS, or live integrations.

## Acceptance

- `/en`, `/fa`, and `/ps` render with correct document direction.
- Lint, typecheck, unit test, end-to-end test, and production build pass.
- Environment variables are documented without secrets.

## Rollback

Revert the bootstrap commits; no database or external-service state is changed.
