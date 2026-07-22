# Project State

- Last updated: 2026-07-22
- Current phase: Version 1.0 post-merge validation and deployment preparation
- Current branch: `codex/feature/listing-images`
- Latest relevant changes: uncommitted Khawas branding and local listing-photograph fallbacks on top of `9ba04e3`; PR #14 merged `codex/feature/home-dashboard-ui` into `main` at `4279831`; PR #12 merged `release/v1.0.0`

## Delivered capabilities

- Locale-prefixed English, Dari, and Pashto Next.js routes with RTL support.
- Database-backed public hotel/attraction discovery, search, filters, signed images, maps, metadata, and sitemap/robots.
- Request-to-book stays, account history, favorites, completed-stay reviews, contact inquiries, and notification outbox.
- Protected administrator listing, image, availability, booking, and inquiry workflows.
- Supabase RLS, private image buckets, upload constraints, booking invariants/rate limit, CI, and response security headers.
- A SQL Editor-safe medium demo seed at `supabase/hosted-demo-seed.sql` covers catalog, valid coordinates for every demo map, amenities, availability, booking states, favorites, reviews, inquiries, and non-deliverable notification history without creating Auth users or Storage objects. Its booking timestamps avoid the production rate-limit trigger, city lookups respect province-scoped uniqueness, and favorite inserts tolerate existing matching favorites.
- A separate SQL Editor-safe expanded seed at `supabase/hosted-expanded-demo-seed.sql` can run independently or after the base seed. It adds five fictional demo accommodations, seven real Afghan attractions, ten province-scoped cities, fourteen amenities, five booking records across all states, two reviews, four favorites, four inquiries, and inert notification history. All listings include English, Dari, and Pashto content plus approximate map points; localized copy remains flagged for native-speaker review.
- On-demand MapLibre detail maps use the free OpenFreeMap Positron style with localized controls, visible attribution, outage fallbacks, and an administrator coordinate picker. The style URL is configurable and no geocoding, routing, account, or API key is used.
- The homepage now uses a project-generated optimized highlands hero inside a lightweight interactive 3D travel portal, real listing covers when administrators provide them, province links, restrained travel themes, and clearer section hierarchy. The portal adds pointer depth and a keyboard focus state while remaining static for touch and reduced-motion users. The traveler dashboard adds localized summary statistics, signed booking/favorite thumbnails, image failure fallbacks, and useful illustrated empty states without changing booking states or RLS.
- Image-less listings now use the photographs in `public/images/extra-images` across discovery cards, detail galleries, favorites, and booking history. All 22 hosted-seed listings have explicit mappings, exact filename matches are preferred, all 21 supplied assets are used, future listings receive a stable deterministic photograph, and administrator-managed private Storage images remain authoritative. Illustrative hotel/place assignments use honest localized alternative text rather than claiming to depict fictional properties.
- The product is branded as Khawas Tourism and Hotel Booking with an original transparent arch-and-mountain mark, matching favicon and metadata icons, and reusable localized wordmarks in the header and footer. English, Dari, and Pashto document titles use the localized full brand name; the symbol remains decorative inside an accessible labeled home link.
- A site-wide light/dark theme system remaps the shared semantic tokens for public, authentication, account, administrator, form, status, footer, and map-control surfaces. The localized navigation toggle follows the operating-system preference until a visitor chooses a theme, then remembers that choice in browser storage and a one-year same-site cookie across routes and reloads.

## Production configuration

- Vercel requires `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Production and Preview. Canonical URLs use `NEXT_PUBLIC_SITE_URL` when configured, otherwise the Vercel-generated production URL.
- Supabase holds database migrations, Auth callback allow-list, private storage buckets, and all notification function secrets.
- `dispatch-notifications` uses a trusted scheduler bearer secret because its gateway JWT check is disabled by `supabase/config.toml`.
- `supabase/seed.sql` is local-only. A normal `supabase db push` does not include it.

## Validation status

- Production anonymous catalog reads previously reproduced `42501: permission denied for function is_administrator`; migration `20260717000800` restores only the helper execute privilege required by RLS and keeps the private schema inaccessible. The configured hosted project now returns expanded active listings to anonymous API reads; retain a migration-status check in the final release checklist.
- Source audit confirmed ordered migrations, private image buckets, callback route `/auth/callback`, OpenStreetMap CSP allowance, and generated robots/sitemap routes.
- Restored the Supabase database contract's required `Relationships` shape so the locked client no longer infers queried table rows as `never` during the Vercel build typecheck.
- The Next.js TypeScript project excludes the separately validated Deno Edge Function.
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
- pnpm 11 CI uses `pnpm-workspace.yaml` to allow only the reviewed native dependency install scripts required by the locked dependency graph.
- Turbopack now uses the repository directory explicitly as its filesystem root. The local development script uses Next.js Webpack mode because this workstation's linked Next package still fails Turbopack module resolution from `src/app`; production builds remain unchanged.
- The development CSP permits `unsafe-eval` only for Webpack Fast Refresh. Production CSP remains free of `unsafe-eval`; the legacy `/dashboard` URL redirects to localized administrator sign-in/access at `/en/admin`.
- Current workstation has Node.js 24, pnpm 11, and no Supabase CLI. Dependencies required manual cache recovery because pnpm's Next.js download timed out; Node 22 plus a normal frozen install and Vercel's Turbopack deployment are still required for final release evidence.
- Phone OTP is hidden by default and requires explicit production configuration after provider acceptance testing.
- OpenFreeMap is a free external best-effort dependency without an SLA. Map outages do not block listing content or administrator coordinate entry; Dari/Pashto map labels use a locally served RTL shaping asset prepared before development and production builds.
- Release PR #12 and homepage/dashboard PR #14 were merged to `main`; no release tag was created because the required Node 22, Supabase, browser, and production validation evidence is still incomplete.
- The configured Vercel deployment renders the expanded seeded catalog on live hotel and attraction pages. A successful deployment log for the final `main` commit, production migration confirmation, DNS, Resend, and scheduler setup are still required for release evidence.

## Remaining owner actions

- Complete the production Supabase setup and Vercel environment values/redirect URLs, redeploy current `main`, deploy migrations and the Edge Function, and configure DNS/HTTPS and a trusted scheduler.
- Verify a Resend sender domain, backups/restores, the production auth flow, and real email delivery.
- Confirm and record production rights for the pre-existing `extra-images` assets, upload verified hotel and attraction cover photography through the administrator interface where appropriate, retain license records, and have the new Dari/Pashto interface and Khawas brand wording reviewed by native speakers.

## Next step

Review, commit, and merge the listing-photograph and Khawas branding changes, then complete final release validation for that exact `main` commit: confirm `20260717000800`, anonymous reads, `/en`, `/robots.txt`, `/sitemap.xml`, and a successful Vercel deployment.
