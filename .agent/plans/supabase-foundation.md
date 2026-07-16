# Supabase Foundation

## Status

- [x] Schema, constraints, helpers, RLS, storage policies, and seed scaffolding.
- [x] SSR clients, session proxy, auth callbacks, protected routes, profile/admin boundaries, and catalog repository fallback.
- [x] Database type contract and regeneration commands.
- [ ] Apply migrations and run RLS/database tests with a local Supabase CLI project. Blocked here: CLI is not installed.
- [ ] Run full Node 22 validation and visual review. Blocked here: checked-in dependencies omit TypeScript/Vitest/Next executables and the host uses Node 24.

## Follow-up

Configure Supabase Auth email redirects and a supported SMS provider before enabling phone OTP in production. Assign administrators only through reviewed database-owner operations.
