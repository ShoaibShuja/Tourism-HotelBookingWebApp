# Listing image fallbacks

## Goal

Replace empty hotel and attraction media placeholders with the photographs in
`public/images/extra-images` across public discovery and traveler account views.

## Scope

- Prefer administrator-managed Supabase images when present.
- Map seeded listings to matching photographs where available.
- Assign stable fallback photographs to remaining and future listings.
- Use localized, meaningful alternative text.
- Cover catalog cards, detail galleries, saved places, and booking history.
- Update tests and project documentation.

## Exclusions

- No Storage uploads or database image metadata changes.
- No schema, RLS, layout, or listing-content changes.
- No image editing or new dependencies.

## Assumptions

- The photographs in `public/images/extra-images` are approved project assets.
- Existing private Storage images remain authoritative.

## Affected areas

- Catalog image resolution.
- Traveler saved-place and booking repositories.
- Image fallback unit coverage.
- Project guide, state, and changelog.

## Implementation

1. Add a centralized slug-to-photo mapping and deterministic fallback helper.
2. Apply it only when signed Storage images are absent.
3. Return fallback galleries for image-less listing details.
4. Add focused tests for exact matches, localization, and unknown slugs.
5. Run formatting, typecheck, lint, tests, and production build.
6. Update release documentation with actual validation results.

## Database and RLS impact

None. All fallback assets are application-owned public files; Storage and RLS
behavior is unchanged.

## Rollout and rollback

Deploy with the application. Roll back by reverting the helper and repository
integration; no data rollback is required.

## Risks

- Some non-matching photos are illustrative rather than exact properties.
- Public-folder assets use conservative cache headers; Next Image optimization
  handles responsive delivery.

## Acceptance criteria

- Every current seeded hotel and attraction renders a photograph without a
  Storage image.
- Exact-name matches use their corresponding photographs.
- Future listings receive a stable photograph.
- Managed Storage images still take priority.
- Focused and full project checks pass.
