# Khawas branding

## Goal

Rename the product to Khawas Tourism and Hotel Booking and introduce a
consistent, accessible logo identity across primary application surfaces.

## Scope

- Generate and optimize an original logo mark.
- Add localized wordmarks in English, Dari, and Pashto.
- Integrate the brand in the header, footer, metadata, and favicon.
- Rename repository-facing product labels and package metadata.
- Add focused component coverage and update project documentation.

## Exclusions

- No domain, database, environment, layout-system, or content-model changes.
- No redesign of listing, booking, account, or administrator workflows.

## Assumptions

- `Khawas` is the approved Latin spelling of the brand.
- Dari and Pashto wordmarks require native-speaker review before release.

## Design direction

- Color: existing semantic Forest Green and Cream, with restrained muted gold.
- Type: existing application type system; bold brand name plus quiet descriptor.
- Layout: compact arch mark beside a two-line localized wordmark.
- Signature: an Afghan architectural arch framing a mountain travel path.

## Implementation

1. Generate a symbol-only mark and remove its chroma-key background.
2. Optimize the mark and derive a favicon.
3. Add a reusable accessible brand lockup component.
4. Update localized navigation labels and document metadata.
5. Update repository name references, tests, and release documentation.
6. Run formatting, typecheck, lint, tests, build, and browser checks.

## Database and RLS impact

None.

## Rollout and rollback

Deploy with the application. Roll back by reverting the branding files and
restoring the prior favicon; no data rollback is required.

## Risks

- Generated raster artwork may need a future vector redraw for print usage.
- Dari and Pashto brand wording needs native-speaker review.

## Acceptance criteria

- Khawas is the only production product name.
- The logo appears in header, footer, metadata icons, and browser favicon.
- The lockup remains readable in LTR, RTL, mobile, desktop, light, and dark modes.
- Automated and visual validation passes.
