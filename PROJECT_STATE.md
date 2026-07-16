# Project State

- Last updated: 2026-07-16
- Current phase: Bootstrap and product-contract setup
- Current branch: master
- Latest relevant commit: `916f2e7` Initial commit from Create Next App

## Current capabilities

- Fresh Next.js 16.2.10 App Router starter with TypeScript and Tailwind CSS.
- No product features, Supabase integration, localization, tests, or deployment configuration are implemented yet.

## Important decisions

- Product scope and exclusions are defined in `AGENTS.md`.
- The existing npm lockfile establishes npm as the package manager unless deliberately migrated with approval.
- Target locales are English (`en`), Dari (`fa`), and Pashto (`ps`); `fa` and `ps` are RTL.
- Booking is request-to-book only, paid at the property.

## Database migration state

- No Supabase project, migrations, RLS policies, storage buckets, or database types exist yet.

## Required environment variables

- None are configured at bootstrap.
- Before Supabase work: public Supabase URL and publishable/anon key; server-only Supabase service credentials only where strictly required.
- Before email work: Resend API key or Supabase SMTP configuration.
- Before map work: provider token only if the selected embed requires one.

## Validation status

- Bootstrap repository not yet validated in this change.
- Existing package scripts: `npm run lint`, `npm run build`.

## Known issues and deferred work

- Git branch layout (`main` and `develop`) has not been established; repository currently uses `master`.
- All application architecture, UI, Supabase setup, localization, test harnesses, CI, and deployment remain deferred.

## Recommended next step

Create the `develop` integration branch, select/configure Supabase, and implement the foundation plan: design tokens, locale routing, environment validation, database schema, RLS, and test tooling.
