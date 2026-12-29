# Hotel discovery, booking, and administration

## Goal

Make it easy to find a hotel, choose dates, send a request, and follow its status. Give the administrator a reliable way to publish and maintain the listing and manage bookings. This plan keeps one concurrent confirmed stay per hotel and retains request-to-book and pay-at-property.

## Scope and sequence

1. Repair catalog query parsing and refine search, filtering, results, and hotel detail hierarchy. Preserve active-listing access and enhance the existing photo and map presentation.
2. Add a navigable availability calendar and an editable booking summary. Resume dates and guest count after sign-in or registration, with the database checking dates and capacity again on submission.
3. Make hotel details, translations, and amenity assignments save atomically. Load saved amenities, support draft preview, show publication state, and let the administrator maintain image metadata and availability blocks.
4. Surface booking transitions and required rejection reason clearly. Keep state and overlap rules authoritative in the database. Preserve completed-stay review eligibility and surface each status in the account.
5. Verify catalog GET queries, localized and responsive layout, keyboard interaction, and seeded traveler and administrator workflows. Run lint, typecheck, unit, browser, database and production checks.

## Data and rollout

Keep the existing schema and storage buckets. Add backward-compatible database functions and strengthen booking state validation. Apply the migration to a disposable database, then to preview before deploying the application. Roll back application code by redeploying the previous build. Use a corrective database migration if a database change needs reversal. Existing bookings, listing records, and assets must survive the rollout.

## Acceptance

A guest can find a hotel in any locale, carry a stay selection through authentication, review their request and later review a completed stay. An administrator can create and preview a draft, edit all three translations and amenities without partial writes, manage images and date blocks, and handle booking transitions. Unavailable dates, missing data, invalid input, and service failures have actionable feedback. Verify live configuration and end-to-end permissions before production rollout. New Dari and Pashto copy needs native-speaker review.
