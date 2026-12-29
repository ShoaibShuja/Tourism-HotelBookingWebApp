# Changelog

## Unreleased

- Added administrator account creation in settings with regular or business access. Requires migration `20261229000400` and server-only Supabase service role key.

- Add a localized password visibility control to sign-in.

- Show account navigation for signed-in users and administration navigation for administrators.

- Add localized role-aware account settings with profile, appearance and relevant account links.

## Unreleased

### Removed

- Removed automatic booking request and status emails, the scheduled sender, and its environment settings. Migration `20261229000100` removes the email delivery queue and its history. Travelers continue to see booking status in their accounts, and Supabase Auth handles confirmation and password reset.

### Added

- Added offline business applications, administrator-controlled access with optional expiry, hotel management and change requests, and assigned-hotel booking visibility. Administrators apply hotel changes manually before recording approval. Migration `20261229000300` requires staging validation before release.

- Added a rerunnable catalog import with 20 real Afghan hotels, source references, and English, Dari, and Pashto copy. Imports are drafts by default for rate and inventory review.

- Redesigned hotel search and detail pages, with a selectable availability calendar, stay estimate, saved hotels, and date and guest selection carried through authentication.
- Added secure draft previews, localized photo metadata and ordering controls, editable date blocks, and clearer booking status and review flows. Migration `20261229000200` makes hotel saves atomic and tightens booking transitions.

- Added a vibrant site-wide dark mode with semantic theme tokens, localized desktop/mobile controls, operating-system defaults, and a persisted user-device preference across routes and reloads.
- Added an image-led localized homepage, province discovery links, restrained travel themes, and a more scannable traveler dashboard with booking and saved-place thumbnails, semantic statistics, resilient image fallbacks, and travel-specific empty states.
- Added a lightweight interactive 3D travel portal to the homepage hero with pointer-responsive depth, a keyboard focus state, a reduced-motion fallback, and a direct link to attraction discovery.
- Added a project-generated Afghanistan highlands hero, lightweight project-authored dashboard illustrations, and an image provenance manifest.
- Added a rerunnable Supabase SQL Editor demo seed with real Afghan geographic and heritage references plus clearly labeled demo operational records for the catalog, booking, inquiry, favorite, and review workflows.
- Added a separate expanded hosted demo seed with five more fictional accommodations, seven more real Afghan attractions, broader province coverage, and additional localized workflow history.
- Added explicit interactive-map coordinate coverage and a post-seed coordinate check to the hosted SQL Editor demo seed.
- Added on-demand MapLibre maps backed by the free OpenFreeMap Positron style, with localized controls, visible attribution, resilient failure states, and an administrator coordinate picker.
- Added matched and deterministic local listing photographs for image-less catalog cards, detail galleries, saved places, and booking history across all three locales while preserving administrator-managed images as the priority.
- Rebranded the product as Khawas Tourism and Hotel Booking with an original optimized arch-and-mountain logo, localized header/footer wordmarks, localized metadata titles, and matching browser icons.

### Fixed

- Made the Afghanistan hotel catalog import a single SQL statement so its temporary tables remain available throughout execution in the Supabase SQL Editor.

- Replaced miscellaneous hotel placeholders with credited WebP property and area photographs across hotel discovery, detail, favorites, and booking history.

- Replaced the always-visible navigation sign-in link with session-aware localized sign-in/sign-out controls, including working Supabase sign-out, pending feedback, and an accessible failure state on desktop and mobile.
- Fixed the hosted demo seed's booking-rate-limit failure, province-scoped city resolution, and favorite rerun conflicts in populated Supabase projects.
- Fixed the expanded hosted seed's profile placeholder instructions so only the executable value matches the replacement token.
- Fixed local development startup by pinning Turbopack's workspace root and using Next.js Webpack mode for this workstation's linked Next package.
- Allowed Webpack Fast Refresh's `unsafe-eval` in development only and redirected the legacy `/dashboard` URL to `/en/admin`.
- Restored the minimum administrator-helper execute permission required for anonymous and authenticated RLS policy evaluation while keeping the private schema inaccessible.
- Preserved Supabase table/foreign-key type correlation across administrator and public catalog queries so Vercel can type-check every narrowed query path.
- Aligned React Hook Form with Zod's coerced input and parsed output types, and adapted the legacy discovery fixture component to the production card contract.
- Corrected the six-week booking availability window and reused existing common translations in localized error and not-found pages.
- Restored Supabase query type inference in production builds by making the checked-in database contract compatible with the locked Supabase client.
- Excluded the Deno Edge Function from the Next.js TypeScript project and allowed Vercel's generated production URL until a custom domain is configured.
- Removed the deprecated TypeScript `baseUrl` setting while preserving the `@/*` source alias.

## 1.0.0 - Pending release validation

### Changed

- Phone OTP is hidden unless the deployment explicitly enables it after SMS-provider acceptance testing.
- Documented the phone-auth prerequisites and database policy test command required before release.

### Added

- Added offline business applications, administrator-controlled access with optional expiry, hotel management and change requests, and assigned-hotel booking visibility. Administrators apply hotel changes manually before recording approval. Migration `20261229000300` requires staging validation before release.

### Added

- Production environment validation for the public site URL and Supabase connection values.
- A beginner deployment and operations guide covering Vercel, Supabase, storage, authentication, email, backups, recovery, and maintenance.
- Edge Function configuration for the scheduler’s custom secret authentication.

### Changed

- Completed the environment example with clear public versus Edge Function secret ownership.
- Refreshed the developer quick start and release preparation records.
- Added an explicit pnpm 11 allow-list for reviewed native dependency build scripts in CI.

## 2026-07-17

- Added production hardening: locked pnpm CI, response security headers, robots/sitemap, upload restrictions, booking throttling, and notification recovery.
- Added administrator listings, images, availability, booking workflow, inquiries, and database guards.
- Added favorites, completed-stay reviews, contact inquiries, and booking notification outbox.
- Added localized database-backed discovery and the initial Next.js/Supabase foundation.
