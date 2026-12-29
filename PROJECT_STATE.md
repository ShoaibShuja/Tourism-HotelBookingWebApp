# Project State

- Last updated: 2026-12-29
- Current phase: Business account and hotel review staging validation
- Current branch: `main`
- Branch starts at the checked-out hotel experience commit `5ab3deb`. No `develop` branch exists locally or on origin.

## Administrator account creation

- Administrators can create regular or active business accounts in settings. Apply migration `20261229000400` and configure the server-only `SUPABASE_SERVICE_ROLE_KEY`; new email addresses are treated as confirmed and passwords must be shared securely. Business grant failures attempt Auth user cleanup; a cleanup failure is reported for operator intervention. Lint, typecheck, 63 Vitest tests and the production build passed on unsupported Node 24. Signed-in browser, native-speaker and Supabase integration checks remain pending.

## Sign-in password visibility

- Sign-in offers a keyboard-accessible password visibility toggle with English, Dari, and Pashto labels. All 59 Vitest tests, lint, typecheck, production build, and `git diff --check` passed on unsupported Node 24. Browser and native-speaker checks remain pending.

## Account navigation

- Authenticated desktop and mobile navigation links to Account; verified administrators also see Administration. Membership is checked server-side. Signed-in browser verification remains pending.

## Account settings

- Localized Account settings provides profile and browser appearance controls, plus role-specific links for administrators, active businesses, and travelers. Expired or revoked business accounts use traveler settings; permissions remain governed by RLS. Signed-in role and RTL browser verification still requires test accounts. Dari and Pashto text needs native-speaker review.

## Delivered capabilities

- The hotel directory has compact filters, locale-aware location selection, and price and rating cues. Hotel details show a localized calendar, estimated AFN stay total, favorites, and the booking intent is restored after sign-in or registration. Travelers can see the current status and rejection reasons and submit a review after checkout and completion.
- The administrator can preview hotel drafts, edit existing amenities, manage photo descriptions, order and cover, manage date blocks, and confirm, reject or complete bookings. The app keeps one calendar per hotel and one confirmed stay per night. Hotel and photo metadata saves are atomic. The hotel workflow plan is in `.agent/plans/2026-12-29-hotel-experience.md`.
- `supabase/afghanistan-hotel-catalog.sql` imports 20 verified hotel names across eight Afghan cities with 60 localized translations and four sourced property map pins. The import is transactional, preserves edits on rerun, and starts with drafts so an operator can verify rates, guest limits and availability. A disposable demo database can opt in to active listings at import.
- Locale-prefixed English, Dari, and Pashto Next.js routes with RTL support.
- Database-backed public hotel/attraction discovery, search, filters, signed images, maps, metadata, and sitemap/robots.
- Request-to-book stays, account history, favorites, completed-stay reviews and contact inquiries.
- Protected administrator listing, image, availability, booking, and inquiry workflows.
- Supabase RLS, private image buckets, upload constraints, booking invariants/rate limit, CI, and response security headers.
- A SQL Editor-safe medium demo seed at `supabase/hosted-demo-seed.sql` covers catalog, valid coordinates for every demo map, amenities, availability, booking states, favorites, reviews, and inquiries without creating Auth users or Storage objects. Its booking timestamps avoid the production rate-limit trigger, city lookups respect province-scoped uniqueness, and favorite inserts tolerate existing matching favorites.
- A separate SQL Editor-safe expanded seed at `supabase/hosted-expanded-demo-seed.sql` can run independently or after the base seed. It adds five fictional demo accommodations, seven real Afghan attractions, ten province-scoped cities, fourteen amenities, five booking records across all states, two reviews, four favorites, and four inquiries. All listings include English, Dari, and Pashto content plus approximate map points; localized copy remains flagged for native-speaker review.
- On-demand MapLibre detail maps use the free OpenFreeMap Positron style with localized controls, visible attribution, outage fallbacks, and an administrator coordinate picker. The style URL is configurable and no geocoding, routing, account, or API key is used.
- The homepage now uses a project-generated optimized highlands hero inside a lightweight interactive 3D travel portal, real listing covers when administrators provide them, province links, restrained travel themes, and clearer section hierarchy. The portal adds pointer depth and a keyboard focus state while remaining static for touch and reduced-motion users. The traveler dashboard adds localized summary statistics, signed booking/favorite thumbnails, image failure fallbacks, and useful illustrated empty states without changing booking states or RLS.
- Image-less hotels in the local and hosted seeds and the new catalog use 13 credited WebP photographs under `public/images/hotel-catalog` across discovery, details, favorites, and booking history. Kabul Grand, Kabul Intercontinental, and Golden Star use verified property photographs. Other hotels use labeled photos of their locations. Administrator-managed private Storage photos take priority. Attraction fallback photos still use `public/images/extra-images`.
- The product is branded as Khawas Tourism and Hotel Booking with an original transparent arch-and-mountain mark, matching favicon and metadata icons, and reusable localized wordmarks in the header and footer. English, Dari, and Pashto document titles use the localized full brand name; the symbol remains decorative inside an accessible labeled home link.
- Global navigation now validates the Supabase user server-side. Anonymous visitors receive localized sign-in links; authenticated visitors receive localized desktop and mobile sign-out forms backed by the hardened Server Action, with pending and accessible failure feedback before a successful redirect to the localized home.
- A site-wide light/dark theme system remaps the shared semantic tokens for public, authentication, account, administrator, form, status, footer, and map-control surfaces. The localized navigation toggle follows the operating-system preference until a visitor chooses a theme, then remembers that choice in browser storage and a one-year same-site cookie across routes and reloads.

## Production configuration

- Apply migration `20261229000200` before deploying the new hotel administrator interface. Existing environment keys and private buckets are used. Dari and Pashto hotel copy needs native-speaker review.
- Vercel requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Production and Preview. Canonical URLs use `NEXT_PUBLIC_SITE_URL` when configured, otherwise the Vercel-generated production URL.
- Supabase holds database migrations, the Auth callback allow-list, and private storage buckets.
- Migration `20261229000100` removes the booking email queue and its trigger. Existing deployments retire the old scheduler, Edge Function, and associated secrets before applying it. Supabase Auth confirmation and password reset continue through Supabase.
- `supabase/seed.sql` is local-only. A normal `supabase db push` does not include it.

## Validation status

- The hotel catalog import now runs as one SQL statement, keeping its temporary tables in scope. PostgreSQL 18 executed it twice successfully against the existing draft catalog.

- Hotel catalog validation passed lint, typecheck, all 54 Vitest tests, the Turbopack production build, focused formatting, and `git diff --check`. A disposable PostgreSQL 18 instance with the migration chain and Supabase-compatible fixtures verified draft-only anonymous access, 20 hotel records, 60 translations, four property pins, preview visibility, and reruns that preserve administrator edits. Chrome passed 12 Playwright tests against the production build. The credential-gated account test skipped. All nine existing hosted demo hotel cards loaded the replacement images, and hotel photo captions and credit-link focus were checked at 320 px in English, Dari, and Pashto.

- Hotel workflow validation passed strict TypeScript, ESLint, 52 Vitest tests, the Turbopack production build, and `git diff --check`. Installed Chrome passed 12 production-build Playwright tests. The credential-gated account test skipped. English, Dari and Pashto hotel detail pages fit at 320px, and desktop photos were visually reviewed.
- PostgreSQL 18 with Supabase-compatible fixtures applied the migration chain and passed the hotel SQL assertions for admin authorization, atomic saves, image order and private storage, date-block changes, overlapping confirmation, rejection, checkout completion, review eligibility and favorites. The Supabase CLI and staging account credentials were unavailable, so the full Supabase harness and signed-in browser checks remain release gates.

- Booking email removal passed strict TypeScript, ESLint with the existing catalog-filter warning, 46 Vitest tests, and the standard Turbopack build of 57 pages. On the production build, five Playwright tests passed and the account and map tests skipped because their inputs were missing. The dev-server run hit a theme-toggle timing failure. Mobile contact-page keyboard focus and layout checks passed in English, Dari, and Pashto.
- A disposable PostgreSQL 18 instance with Supabase-compatible auth/storage fixtures applied the migration chain, preserved an existing booking during the upgrade, and verified booking requests, all four booking states, cross-user access restrictions, completed-stay reviews, contact inquiries, and two runs of each hosted seed. The Supabase CLI test suite could not run because the CLI was unavailable. Production has yet to receive the migration and scheduler cleanup.
- Production anonymous catalog reads previously reproduced `42501: permission denied for function is_administrator`; migration `20260717000800` restores only the helper execute privilege required by RLS and keeps the private schema inaccessible. The configured hosted project now returns expanded active listings to anonymous API reads; retain a migration-status check in the final release checklist.
- Source audit confirmed ordered migrations, private image buckets, callback route `/auth/callback`, OpenStreetMap CSP allowance, and generated robots/sitemap routes.
- Restored the Supabase database contract's required `Relationships` shape so the locked client no longer infers queried table rows as `never` during the Vercel build typecheck.
- A focused TypeScript 5.9.3 check against Supabase 2.110.6 passed for the favorites query after explicit per-table relationships were added; configuration JSON, TypeScript configuration loading, SEO transpilation, and `git diff --check` also passed.
- Supabase 2.110.6 queries that switch between hotels and attractions now keep literal table/foreign-key pairs in narrowed branches across administrator and catalog reads and writes.
- Full TypeScript, focused ESLint, all 16 unit/component tests, and a clean Next.js webpack production build passed with placeholder public values; compilation, TypeScript, all 57 generated pages, and trace collection completed.
- Interactive-map validation passed full TypeScript, ESLint with one pre-existing warning, all 27 Vitest tests, focused formatting, `git diff --check`, and a webpack production build of all 57 pages. MapLibre remains in an activation-only JavaScript chunk. Playwright could not launch because the Chromium download timed out; the seeded map scenario also requires `E2E_HOTEL_SLUG`.
- Homepage/dashboard UI validation passed strict TypeScript, ESLint with the same pre-existing catalog-filter warning, all 31 Vitest tests, `git diff --check`, and a Next.js webpack production build of all 57 pages. Playwright used installed Chrome: four homepage tests passed at mobile LTR, desktop LTR, and mobile RTL sizes with no horizontal overflow; account and map scenarios skipped because their credential/seed environment values were not set. Generated screenshots were visually reviewed.
- The interactive hero follow-up passed focused formatting, strict TypeScript, ESLint with the same pre-existing warning, all 32 Vitest tests, and a webpack production build of all 57 pages. Fresh English desktop/mobile and Dari mobile screenshots were visually reviewed with no horizontal overflow.
- Dark-mode validation passed strict TypeScript, ESLint with the same pre-existing warning, all 33 Vitest tests, a webpack production build of all 57 pages, and five public Playwright scenarios; account and map scenarios remained credential/seed-gated. English desktop home/discovery and Dari mobile navigation screenshots were visually reviewed; explicit preferences persisted across reloads and routes, the operating-system default was honored, key dark-theme text pairs measured above 8:1 contrast, and no horizontal overflow appeared at 390px or 1440px.
- Expanded hosted-seed validation passed an isolated PostgreSQL-compatible execution, and the user's hosted Supabase run was verified through read-only API counts: five hotels, seven attractions, five bookings, two reviews, four favorites, four inquiries, and three availability blocks. Anonymous API reads return all expanded listings, and live-browser checks on the configured Vercel deployment render all five new hotels, six new attractions on the first 12-item page, and Takht-e Rostam on page two. The SQL Editor's later `relation "the" does not exist` error occurred after the seed transaction committed and came from additional editor content. SQL lexical balance, UUID-shape checks, complete three-locale coverage for all 12 listings, focused Prettier checks, and `git diff --check` also passed.
- Local listing-photograph validation passed focused and full tests (37 tests), strict TypeScript, ESLint with the one pre-existing catalog-filter warning, `git diff --check`, and a Webpack production build of all 57 pages. Installed Chrome verified 9/9 hotel cards and 12/12 first-page attraction cards in English plus equivalent Dari hotel and Pashto attraction pages: every card loaded a local photograph with zero placeholders or failed images. The Gardens of Babur detail loaded both matched photographs with zero placeholders. The default Turbopack build remains blocked by the documented local linked-package root issue, and the workstation remains on unsupported Node 24.
- Khawas branding validation passed strict TypeScript, ESLint with the same pre-existing warning, all 38 tests, and a Webpack production build of all 57 pages. Installed Chrome verified English desktop, Dari mobile RTL, and Pashto mobile RTL in dark mode: two logo lockups loaded per page, localized document titles and icon links were present, and no failed logos or horizontal overflow appeared. Screenshots were visually reviewed.
- Navigation sign-out validation passed strict TypeScript, ESLint with the same pre-existing warning, all 46 tests, `git diff --check`, and a Webpack production build of all 57 pages. Tests cover Supabase session clearing, localized redirects, safe action failures, validated authenticated/anonymous header state, conditional sign-in/sign-out rendering, and accessible failure feedback. Installed Chrome verified anonymous English, Dari, and Pashto mobile navigation with no sign-out control or horizontal overflow. The credential-gated Playwright account scenario now verifies mobile sign-out and restored anonymous navigation when `E2E_USER_EMAIL` and `E2E_USER_PASSWORD` are supplied; those credentials were not available locally.
- pnpm 11 CI uses `pnpm-workspace.yaml` to allow only the reviewed native dependency install scripts required by the locked dependency graph.
- Turbopack now uses the repository directory explicitly as its filesystem root. The local development script uses Next.js Webpack mode because this workstation's linked Next package still fails Turbopack module resolution from `src/app`; production builds remain unchanged.
- The development CSP permits `unsafe-eval` only for Webpack Fast Refresh. Production CSP remains free of `unsafe-eval`; the legacy `/dashboard` URL redirects to localized administrator sign-in/access at `/en/admin`.
- Current workstation has Node.js 24, pnpm 11, and no Supabase CLI. Dependencies required manual cache recovery because pnpm's Next.js download timed out; Node 22 plus a normal frozen install and Vercel's Turbopack deployment are still required for final release evidence.
- Phone OTP is hidden by default and requires explicit production configuration after provider acceptance testing.
- OpenFreeMap is a free external best-effort dependency without an SLA. Map outages do not block listing content or administrator coordinate entry; Dari/Pashto map labels use a locally served RTL shaping asset prepared before development and production builds.
- Release PR #12 and homepage/dashboard PR #14 were merged to `main`; no release tag was created because the required Node 22, Supabase, browser, and production validation evidence is still incomplete.
- The configured Vercel deployment renders the expanded seeded catalog on live hotel and attraction pages. A successful deployment log for the final `main` commit, production migration confirmation and DNS setup are still required for release evidence.

## Remaining owner actions

- Complete the production Supabase setup and Vercel environment values/redirect URLs, redeploy current `main`, apply reviewed migrations, and configure DNS/HTTPS.
- Verify backups/restores and the production Auth flow, including confirmation and password reset.
- Confirm and record production rights for the pre-existing `extra-images` assets, upload verified hotel and attraction cover photography through the administrator interface where appropriate, retain license records, and have the new Dari/Pashto interface and Khawas brand wording reviewed by native speakers.

## Business accounts

- Migration `20261229000300` and localized account and administrator pages add offline applications, active/expired/revoked business access, hotel claim and written change requests, administrator review, and assigned-hotel booking visibility. Hotel changes are applied manually by the administrator before approval; no online payment is taken.
- PostgreSQL 18 with a minimal Supabase-like fixture passed migration execution and checks for self-grant denial, unassigned change denial, assignment, scoped booking reads, and revocation. The Supabase CLI was unavailable; the complete migration chain, new pgTAP test, real storage/Auth/RLS behavior and signed-in browser workflows still require a test Supabase project. Native-speaker review of Dari and Pashto remains required.
- Lint, typecheck, 54 existing Vitest tests and the production build passed on unsupported Node 24. Playwright using installed Chrome with one worker: nine passed, two failed (theme-toggle state and selected calendar day), and two skipped for missing test inputs. The default browser binary was unavailable.

## Next step

Run the business migration and database tests in an isolated test Supabase project, then verify signed-in application, administrator review, hotel requests, booking visibility, revocation and expiry in all locales before release.
