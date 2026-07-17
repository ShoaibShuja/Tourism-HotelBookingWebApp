# Project Guide

## Overview

This project will be a multilingual Afghan tourism and hotel booking web application. Travelers can discover hotels and attractions, request a booking, and pay at the property. An administrator manages all listings and requests.

## Included and excluded features

Included: hotel and attraction discovery, search/filtering, localized detail pages, request-to-book, availability, account profiles, favorites, completed-stay reviews, inquiries, email notifications, and one administrator dashboard.

Excluded: online payments, hotel-owner accounts, multi-tenancy, advanced roles, currency conversion, dynamic pricing, recommendations, chat, native apps, OTA sync, loyalty, blog/CMS, push notifications, and listing approval workflows.

## Technology summary

Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Supabase, next-intl, and Vercel form the core. Use pnpm. The supported locales are English, Dari, and Pashto.

## Folder guide

- `src/app/`: locale-aware application routes and UI.
- `src/components/`: shared UI and layout primitives.
- `src/i18n/`: locale routing and request configuration.
- `src/lib/`: environment, Supabase, and application utilities.
- `messages/`: localized UI messages.
- `public/`: public static assets.
- `.agent/plans/`: accepted implementation plans.
- `docs/`: owner/developer documentation.
- `PROJECT_STATE.md`: current work state and next action.

## Public discovery

Public hotel and attraction routes use active Supabase listings only. Hotel filters are server-rendered and preserved in URL search parameters: localized full-text search, province, city, price range, minimum star rating, and stable price/id pagination. Attraction filters support localized full-text search, province, city, category, and stable slug/id pagination. The public catalog deliberately fails through the route error state when public Supabase configuration is absent; it never presents fixture content as live inventory.

Details use localized database content, private-storage signed image URLs, public review summaries, amenities, a request-to-book sign-in entry point, and a no-key OpenStreetMap embed when verified coordinates exist. No rating, review, availability, or map data is fabricated. The Dari and Pashto discovery copy should receive a native-speaker review before release.

## Local setup

1. Install Node.js 22 (the repository currently pins `>=20 <24` because the next-intl SWC plugin does not load under the local Node.js 24 runtime).
2. Run `pnpm install --frozen-lockfile`.
3. Copy the future `.env.example` to `.env.local` and enter the required values.
4. Run `pnpm dev` and open the displayed local address.

## Environment configuration

Copy `.env.example` to `.env.local` before configuring Supabase or email. Never commit `.env.local` or real credentials. Public Supabase URL/publishable key may be exposed to the browser; service role and Resend keys are server-only.

## Trust and communication operations

Favorites are owner-scoped. Completed bookings may produce one review each; the database derives the authenticated user and verifies the completed booking before insert. Contact inquiries are private to administrators, use a hidden honeypot, and apply a five-minute sender-email throttle.

Booking notifications use the `notification_outbox` table and `supabase/functions/dispatch-notifications`. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL`, and `NOTIFICATION_CRON_SECRET` as Supabase Edge Function secrets, then deploy with `supabase functions deploy dispatch-notifications`. Configure Supabase Cron or an equivalent trusted scheduler to call the function with `Authorization: Bearer <NOTIFICATION_CRON_SECRET>`. The function retries provider failures up to five times and records only delivery status, attempt count, provider message id, and safe error code. It sends no email locally unless the function is deployed and its secrets are set; inspect the outbox in local Supabase during development.

## Supabase development

Install the Supabase CLI, then run `supabase start`, `supabase db reset`, and `pnpm supabase:types`. The checked-in migrations under `supabase/migrations/` are ordered and the fictional `supabase/seed.sql` is repeatable local-only data. Run `pnpm supabase:db:test` for database/RLS assertions when the CLI and local containers are available. Never run `supabase db reset` against a linked remote project.

The public catalog reads Supabase only when both public Supabase variables are configured; otherwise it deliberately uses the typed static fixtures for local UI onboarding. This fallback is not production inventory. Email/password is active through Supabase Auth. Phone OTP is implemented in the UI but requires a supported SMS provider, CAPTCHA, rate limits, and confirmed Afghan delivery before enabling it in Supabase.

Public catalog pages are intentionally dynamic while inventory changes are managed manually. Queries select only public-facing fields, use database search indexes, and paginate deterministically. Add cache invalidation only alongside reviewed administrator mutations; account and administration reads are never cached.

## User and administrator manuals

### Administrator manual

Administrators sign in and open the locale-prefixed `/admin` route. The overview shows booking counts and popular hotels. Use Hotels and Attractions to create drafts, complete English, Dari, and Pashto content, add an image, preview, then activate. Deactivate instead of deleting a listing to preserve traveler history. Booking confirmation is rechecked in the database and may fail when dates conflict; rejected bookings may include a reason. Availability blocks cannot overlap confirmed stays. Contact inquiries are visible only to administrators.

These workflows will be added with their related features. The intended traveler flow is: select language, search a destination, view a listing, request dates, then receive a booking-status email. The intended administrator flow is: sign in, manage listings/availability, and approve, reject, or complete eligible bookings.

## Branding, content, maps, database, and storage

Forest Green and Cream semantic tokens are defined in `src/app/globals.css`. Locale routes use `/en`, `/fa`, and `/ps`; Dari and Pashto render RTL. Generated Supabase types are written to `src/lib/supabase/database.types.ts` through `pnpm supabase:types` after the Supabase CLI and project are configured.

## Deployment and troubleshooting

The target host is Vercel. Run `pnpm dev` and open the displayed local address; the root URL redirects to `/en`. Do not create a top-level `app/` directory when this project uses `src/app/`, because Next.js will select it as the route root and the locale routes will return 404. CI runs frozen install, formatting, lint, typecheck, unit tests, production build, and a production dependency audit on Node 22. Keep initial JavaScript below 200 KB per public route and avoid CLS above 0.1 in release review. Deployment, backups, recovery, common problems, glossary, and phase history will be expanded as infrastructure and features are added.

## Change history

- 2026-07-16: Project product and engineering contract bootstrapped.
- 2026-07-16: Locale-aware App Router, developer tooling, environment, and testing foundation added.
- 2026-07-16: Static three-locale public discovery MVP and semantic visual system added.
