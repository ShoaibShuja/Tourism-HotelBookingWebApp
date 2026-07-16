# Traveler Trust and Communication

## Goal

Deliver authenticated favorites, completed-stay reviews, private contact inquiries, and resilient transactional email notifications.

## Scope

- Database-owned favorite, review, inquiry, and notification-outbox invariants with RLS.
- Localized public and account interfaces for favorites, reviews, and contact inquiries.
- A Resend-backed, cron-invoked Supabase Edge Function that safely drains notification work.
- Focused unit, component, RLS, and end-to-end coverage plus operating documentation.

## Exclusions

- Payments, anonymous reviews, inquiry chat, owner accounts, and administrator management screens beyond the existing database authorization model.

## Decisions

- A user can save one favorite per active hotel or attraction and only one review per completed booking.
- Review creation, favorites, and inquiries use security-definer RPCs that derive `auth.uid()`; RLS remains the read/ownership boundary.
- Booking triggers enqueue idempotent notification records. A scheduled Edge Function with server-only secrets sends email and records safe attempt metadata; provider failure never rolls back bookings.

## Affected areas

- `supabase/migrations/`, `supabase/functions/`, typed database contract, booking/catalog repositories and server actions.
- Hotel/attraction detail, account/favorites, contact, localized messages, tests, environment and project documentation.

## Validation

- Test database RLS and RPC eligibility/idempotency where local Supabase is available; test schemas/components and critical Playwright journeys.
- Run lint, typecheck, unit tests, E2E tests, and build under Node 22 with `pnpm install --frozen-lockfile`.
