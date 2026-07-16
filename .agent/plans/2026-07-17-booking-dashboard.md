# Booking Request and Traveler Dashboard

## Goal

Deliver authenticated request-to-book, truthful availability, and an owner-scoped traveler dashboard in English, Dari, and Pashto.

## Scope

- Public month availability calendar using confirmed bookings and administrator blocks only.
- A security-definer, idempotent booking-request RPC that validates dates, hotel capacity, active status, and conflicts in one transaction.
- Authenticated request form, receipt, profile editing, and booking-history presentation.
- RLS/database assertions, focused component and validation tests, and the related documentation.

## Exclusions

- Payments, cancellation/modification/refund, messaging, and booking notes. The accepted `bookings` schema has no note field.

## Rules

- Kabul timezone is authoritative for the "past" boundary; stored stay dates are PostgreSQL `date` values and are never converted through JavaScript timestamps.
- Pending requests are non-blocking. Confirmed bookings and administrator blocks are blocking, with half-open date ranges `[check_in, check_out)`.
- The RPC takes no user identifier, derives it from `auth.uid()`, locks the hotel, and de-duplicates retries through a caller-supplied request token.

## Acceptance

- Server actions authenticate and validate input, and database RLS provides the final ownership boundary.
- Dashboard data is dynamic and never put in public caches.
- The form, calendar, and status labels are localized and RTL-safe.
