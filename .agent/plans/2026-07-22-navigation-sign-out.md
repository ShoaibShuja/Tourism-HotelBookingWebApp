# Navigation sign-out

## Goal

Show a working localized sign-out action in the global navigation when a valid
Supabase user session exists, while retaining sign-in for anonymous visitors.

## Scope

- Resolve the current user in the server-rendered site header.
- Render sign-in or sign-out consistently in desktop and mobile navigation.
- Reuse and harden the existing Supabase sign-out Server Action.
- Add pending and failure states in all three locales.
- Add focused component tests and update project documentation.

## Exclusions

- No auth-provider, callback, profile, RLS, or account-page redesign.
- No database, migration, or environment changes.

## Assumptions

- Supabase auth cookies remain the session source of truth.
- A failed session lookup should safely render sign-in.

## Implementation

1. Validate the locale passed to the sign-out Server Action and return a safe
   failure state when Supabase cannot clear the session.
2. Resolve authenticated state in the server header using `auth.getUser()`.
3. Add a reusable navigation auth control with pending and error feedback.
4. Cover anonymous and authenticated navigation states with component tests.
5. Run formatting, typecheck, lint, tests, build, and browser validation.
6. Update project state, guide, and changelog.

## Database and RLS impact

None. Authentication continues to use Supabase Auth cookies.

## Rollout and rollback

Deploy with the application. Roll back the header/auth-control changes; no data
rollback is required.

## Risks

- Header session validation adds one Supabase Auth request per rendered route.
- Network failures intentionally fall back to the anonymous navigation state.

## Acceptance criteria

- Anonymous visitors see Sign in.
- Authenticated visitors see Sign out on desktop and mobile.
- Successful sign-out clears the session and redirects to the localized home.
- Pending and failure states are accessible and localized.
- Automated validation passes.
