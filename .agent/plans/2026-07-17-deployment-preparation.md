# Deployment Preparation

## Goal

Make production delivery repeatable and document safe operation for a first-time owner.

## Scope

- Validate required public production environment values during build.
- Document Supabase, Vercel, storage, auth callbacks, Resend, maps, recovery, and maintenance.
- Refresh the README, changelog, and project state.

## Exclusions

- No remote project linking, migration application, deployment, DNS change, or credential creation.

## Checks

- Run frozen pnpm installation and the configured quality commands where the local runtime permits.
- Verify migration order, seed isolation, callback paths, headers, storage policies, robots, and sitemap from source.

## Acceptance

- A new owner can prepare each dashboard, deploy safely, and identify credential-required steps without real values in Git.
