# Homepage and traveler dashboard UI improvement

## Goal

Improve the localized public homepage and traveler account dashboard with licensed imagery, controlled accent color, stronger hierarchy, responsive layouts, and accessible image fallbacks without changing product behavior.

## Scope

- Refresh `/{locale}` with an image-led hero, province links, featured attractions, selected hotels, travel themes, and clearer booking guidance.
- Refresh `/{locale}/account` and `/{locale}/account/favorites` with summary statistics, listing thumbnails, improved booking cards, and travel-specific empty states.
- Extend user-scoped reads to return localized cover-image data from the existing private Supabase buckets.
- Add semantic color/status tokens, localized copy, focused tests, and asset provenance documentation.

## Exclusions

- No database migration, new bucket, payment flow, booking state, administrator redesign, or public route change.
- No external image CDN, carousel, video, geocoding, or animation framework.

## Assumptions

- Dashboard means the traveler account route.
- Existing `rejected` remains the negative booking state; `cancelled` is not introduced.
- The generated hero and project-authored illustrations are project-owned assets; listing photography remains administrator-managed.

## Affected areas

- Homepage and traveler account route components.
- Shared listing media, empty state, and booking status components.
- Booking and saved-place repositories.
- Global semantic tokens, translations, tests, and operating documentation.

## Implementation steps

1. Add optimized project assets and provenance documentation.
2. Add semantic accent/status tokens and reusable responsive media behavior.
3. Extend authenticated booking and favorite queries with localized signed cover images.
4. Implement homepage hierarchy and responsive content sections.
5. Implement account summary, booking cards, saved-place preview, favorites grid, empty states, and matching skeletons.
6. Add three-locale copy and focused unit/component/Playwright coverage.
7. Run formatting, typecheck, lint, tests, production build, and available browser checks.
8. Update project state, guide, and changelog with actual validation evidence.

## Database and RLS impact

No schema or policy changes. New reads use the authenticated Supabase client and existing user/listing/storage policies. Signed URLs remain short-lived and server-generated.

## Tests

- Repository mapping and localized signed-cover behavior.
- Image failure fallback, status semantics, summary cards, booking cards, saved cards, and empty states.
- Homepage and account behavior across English, Dari, and Pashto at mobile, tablet, and desktop widths.
- Full formatting, TypeScript, ESLint, Vitest, Next.js build, and Playwright when Chromium is available.

## Rollout and rollback

Deploy through a Vercel Preview after the existing release blockers are resolved. Roll back by reverting the focused UI commit; no database rollback is needed.

## Risks

- Missing or expired signed images must fall back without layout shift.
- New translated copy requires native-speaker review.
- Generated hero imagery is representative, not a named documentary location.

## Acceptance criteria

- Homepage and traveler dashboard visibly use imagery without increasing decorative noise.
- All interactive controls remain keyboard accessible and at least 44px high.
- Layouts work in LTR/RTL without horizontal overflow at 375px, 768px, and 1440px.
- Only the hero is preloaded; below-fold and dashboard imagery remains lazy.
- Existing booking, favorites, profile, localization, RLS, and administrator image workflows continue to work.
