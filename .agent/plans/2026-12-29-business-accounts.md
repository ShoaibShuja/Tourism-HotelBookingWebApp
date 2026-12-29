# Business accounts and hotel review

## Goal and scope
Enable signed-in travelers to apply for offline business access, administrators to grant or revoke it with optional expiry, and approved businesses to submit hotel creation, management, and change requests for administrator review. Keep the shared sign-in and administrator-controlled booking transitions.

## Assumptions and exclusions
Business subscription arrangements are handled offline; no payment processing. Administrator review is required for all business hotel changes. Existing active listings remain public until an administrator applies approved changes. Booking decisions remain administrator-only.

## Ordered steps
1. Add private-by-default application, business-access, hotel-assignment and submission records with RLS and privileged review functions.
2. Add validated server actions and localized account and administrator review interfaces. Provide submission and decision feedback.
3. Connect approved hotel submissions to administrator editing and assignment, preserving existing publishing checks and booking invariants.
4. Verify cross-account and expired/revoked access, review races, responsive three-locale and keyboard flows, then run lint, typecheck, tests, database tests, browser tests and build.
5. Update operational documentation and changelog; deploy migration before application and test against a staging Supabase project.

## Database and authorization
Use authenticated identity from the database, administrator-only decisions, owner-only reads, active access and hotel assignment checks. Business users never write published listings or booking states directly. Review decisions must serialize and remain consistent with access revocation. Never expose privileged credentials.

## Rollout, rollback and acceptance
Back up and apply the additive migration before deploying the interface. Roll back the application first; retain review records for reconciliation before reverting the migration. Acceptance requires both account types to share authentication, a complete reviewed submission workflow, secure RLS isolation, three-localization accessibility checks, and all relevant validation. Supabase CLI and authenticated test credentials may be needed for release evidence.
