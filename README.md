# Afghan Tourism and Hotel Booking System

A multilingual, request-to-book tourism platform for Afghanistan. Travelers can discover hotels and attractions, request hotel stays, and pay at the property. Administrators will manage listings, availability, bookings, and inquiries.

## Development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000`; locale routes are available at `/en`, `/fa`, and `/ps`.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

See `docs/PROJECT_GUIDE.md` for environment and project conventions, and `AGENTS.md` for the persistent engineering contract.
