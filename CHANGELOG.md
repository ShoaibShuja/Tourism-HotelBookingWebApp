# Changelog

## Unreleased

- Added locked pnpm dependency management and Node 22 GitHub quality checks.
- Added response security headers, localized indexing controls, sitemap, and robots policy.
- Hardened notification recovery, administrator image validation, booking abuse limits, and storage upload policy constraints.

## Unreleased

- Added protected administrator dashboard routes for overview, listings, bookings, availability, and inquiries.
- Added database guards for booking transitions and availability-block conflicts plus administrator booking RPCs.

All notable changes are documented here.

## Unreleased

### Added

- Owner-scoped favorites, completed-stay review enforcement, private localized contact inquiries with honeypot/throttling, and a resilient booking-notification outbox with a Resend Edge Function.

- Database-backed, localized public hotel and attraction discovery with URL-preserved filters, Postgres search, stable pagination, signed image galleries, map embeds, detail metadata, and accurate hotel structured data.
- Public catalog query indexes and focused URL-filter/RLS test coverage.

### Changed

- Public catalog routes no longer use static fixtures when Supabase is unavailable.

### Fixed

- Restored discovery of the `src/app` route tree by moving the favicon out of a conflicting top-level `app` directory.

### Added

- Durable product, engineering, planning, state, and owner-guide documentation for the Afghan tourism and hotel booking application.
- Locale-aware Next.js foundation for English, Dari, and Pashto with RTL support.
- Shared route, Supabase, environment, test, formatting, and Playwright configuration.
- Semantic Forest Green and Cream public design system with responsive and RTL-aware navigation, footer, state components, filters, cards, gallery, forms, and request-to-book presentation.
- Typed static hotel and attraction fixtures plus three-locale public, contact, auth, account, and administration MVP routes.
- Fixture coverage and a public navigation Playwright check.
- Localized skip-link and shared visual-media accessibility coverage.
- Supabase foundation migrations, RLS, private image storage policies, fixtures seed, and database verification scaffolding.
- SSR session handling, email/password and phone OTP auth flows, recovery callback, protected account/admin routes, and typed public catalog repository fallback.
