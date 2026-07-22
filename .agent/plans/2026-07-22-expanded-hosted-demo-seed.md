# Expanded hosted demo seed

## Goal

Add a separate Supabase SQL Editor seed with slightly more realistic demo coverage than `supabase/hosted-demo-seed.sql` so both scripts can be loaded for a fuller website catalog.

## Scope

- Add new Afghan provinces, cities, fictional accommodations, real attractions, localized content, amenities, availability, bookings, reviews, favorites, inquiries, and inert notification history.
- Keep every accommodation, price, availability, contact, and review clearly marked as demo data.
- Make catalog inserts rerunnable and operational inserts deterministic.
- Document execution order and limitations.

## Exclusions

- No migrations, RLS changes, Auth user creation, administrator grants, Storage objects, or email delivery.
- No claims that fictional accommodations represent operating businesses or live inventory.

## Assumptions

- All migrations are already applied.
- The operator supplies one existing `public.profiles.id`.
- Dari and Pashto copy will receive native-speaker review before production use.

## Affected areas

- `supabase/hosted-expanded-demo-seed.sql`
- `PROJECT_STATE.md`
- `docs/PROJECT_GUIDE.md`
- `CHANGELOG.md`

## Implementation

1. Seed province-scoped geography and reusable amenities.
2. Seed five fictional demo accommodations and seven real attractions with three locales and map coordinates.
3. Seed representative availability, booking, review, favorite, inquiry, and non-deliverable notification records.
4. Add post-run verification queries and usage documentation.
5. Run static SQL checks, formatting checks, and `git diff --check`.

## Database and RLS impact

- Data-only SQL run from the Supabase SQL Editor owner context.
- No schema, policy, grant, function, or Storage changes.
- Transaction rollback protects against partial execution.

## Rollout and rollback

- Run after the base hosted seed when both datasets are wanted, or independently for only the expanded dataset.
- Roll back before commit on any error. After success, remove seeded rows by their `-expanded-demo` slugs and fixed UUIDs if cleanup is required.

## Risks

- Real-world access conditions can change; descriptions direct visitors to verify locally.
- Approximate map points must not be used for navigation.
- Localization may need native-speaker corrections.

## Acceptance criteria

- The new file contains more catalog and workflow records than the base seed.
- It does not create users, privileges, Storage objects, or deliverable email.
- Catalog inserts can be rerun without duplicate rows.
- All listings have `en`, `fa`, and `ps` translations and valid coordinate pairs.
