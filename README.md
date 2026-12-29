# Khawas Tourism and Hotel Booking

Multilingual, request-to-book discovery for Afghan hotels and attractions. Travelers pay at the property; there are no online payments, hotel-owner accounts, chat, or marketplace features.

## Developer quick start

1. Install Node.js 22 and pnpm 11.
2. Run `pnpm install --frozen-lockfile`.
3. Copy `.env.example` to `.env.local` and enter the three public values.
4. Run `pnpm dev`, then open `http://localhost:3000`.

Useful commands:

```text
pnpm lint
pnpm typecheck
pnpm test
pnpm supabase:db:test
pnpm test:e2e
pnpm build
```

For a local database, install the Supabase CLI, run `supabase start`, then `supabase db reset`. This is local-only: never run `db reset` against production.

## Before a production deployment

- Set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel Production and Preview. Production builds fail when any is missing.
- For upgrades from a deployment with automatic booking email, follow the [retirement steps](docs/PROJECT_GUIDE.md#retire-automatic-booking-email) before applying migrations.
- Link the intended Supabase project, use `supabase db push --dry-run`, then apply reviewed migrations with `supabase db push`.
- Set Supabase Auth Site URL and redirect URLs for `/auth/callback`.
- Keep `NEXT_PUBLIC_PHONE_AUTH_ENABLED=false` until the SMS provider, CAPTCHA, E.164 handling, rate limits, and Afghan delivery have passed Preview acceptance.

The owner runbook, environment table, recovery procedures, and customization paths are in [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md).
