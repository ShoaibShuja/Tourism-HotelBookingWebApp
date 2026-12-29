# Project Guide

## 1. What this application is

This is a three-language (`en`, `fa`, `ps`) website for finding Afghan hotels and attractions. Travelers can create an account, save favorites, request a stay, pay at the property, view booking history, review completed stays, and send an inquiry. One administrator manages the catalog, images, availability, bookings, and inquiries.

It does not take online payments or provide chat, currency conversion, dynamic prices, loyalty, a blog, or mobile apps. Business access is granted by an administrator after an offline subscription application.

Sign-in includes an eye control to show or hide the entered password. The control is keyboard accessible and localized.

### Business accounts and hotel requests

Apply migration `20261229000300` before deploying these pages. Signed-in users can apply under Account → Business account. The administrator reviews applications under Admin → Business account review, optionally sets an expiry date, and can activate or revoke access later. Subscription arrangements happen offline; the application collects no payment.

Approved businesses can request creation of a hotel, management of an existing hotel, or changes to an assigned hotel. They provide written details; the administrator verifies management claims and uses the existing hotel editor to create or update the listing **before** marking the request approved. For a new hotel, select the created hotel when approving the request; this assigns the business to the hotel. Administrators retain publishing, image, availability, and booking decision controls. Businesses can see booking dates and statuses for their assigned hotels while access is active. Expiry dates end at 23:59:59 UTC on the selected date. A rejected or revoked applicant can apply again.

The business interfaces and Dari/Pashto translations require staging and native-speaker review before release. Validate assignment, revocation, expiry, cross-user isolation, and booking visibility with test accounts; see `.agent/plans/2026-12-29-business-accounts.md`.

## 2. Folder guide

| Path                          | Purpose                                                       |
| ----------------------------- | ------------------------------------------------------------- |
| `src/app`                     | Pages, routes, server actions, metadata, and global styles.   |
| `src/components`              | Reusable public, booking, admin, and form interface pieces.   |
| `messages`                    | English, Dari, and Pashto interface text.                     |
| `src/lib`                     | Supabase clients, schemas, repositories, formatting, and SEO. |
| `supabase/migrations`         | Ordered database and security changes.                        |
| `supabase/seed.sql`           | Fictional local-only sample data.                             |
| `e2e` and `src/**/*.test.tsx` | Browser and unit/component checks.                            |

## 3. Local setup

1. Install Node.js 22 and pnpm 11.
2. Run `pnpm install --frozen-lockfile`.
3. Copy `.env.example` to `.env.local`.
4. Fill the three public values below, then run `pnpm dev`.
5. Visit `http://localhost:3000`; it redirects to `/en`.

The Next.js configuration fixes Turbopack's filesystem root to this repository. On this workstation, `npm run dev` and `pnpm dev` use Next.js Webpack mode because its linked Next package cannot resolve Turbopack modules from `src/app`. Production builds remain unchanged.

Webpack Fast Refresh needs the development-only CSP allowance for `unsafe-eval`; it is not sent in production. The public entry point is `/{locale}` and the dashboard routes are `/{locale}/account` and `/{locale}/admin`. A legacy `/dashboard` request redirects to `/en/admin`.

For a local database, install the Supabase CLI, run `supabase start`, then `supabase db reset`. The reset loads `supabase/seed.sql` locally. Never link a production project before running that command.

## 4. Environment values

Set public values in Vercel for **Production and Preview**. Never commit `.env.local` or real values.

| Variable                               | Visibility                 | Where it comes from                           | Use                                                                            |
| -------------------------------------- | -------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                 | Public, optional on Vercel | Final custom HTTPS domain                     | Overrides the Vercel-generated URL for canonical URLs, sitemap, and robots.    |
| `NEXT_PUBLIC_SUPABASE_URL`             | Public                     | Supabase Dashboard: Connect or Settings > API | Browser/server connection to this project.                                     |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public                     | Supabase Dashboard: Connect or Settings > API | Browser/server public API access.                                              |
| `NEXT_PUBLIC_PHONE_AUTH_ENABLED`       | Public                     | Set `true` only after SMS acceptance          | Keeps phone OTP hidden unless the configured provider is ready for production. |
| `NEXT_PUBLIC_MAP_STYLE_URL`            | Public, optional           | OpenFreeMap or compatible style URL           | Overrides the free OpenFreeMap Positron style used by interactive maps.        |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`   | Server-only, optional      | Generate once                                 | Needed only for multiple self-hosted Next.js instances, not normal Vercel use. |

Production builds require the two public Supabase values. Until a custom domain exists, canonical URLs use Vercel's generated production URL. Set `NEXT_PUBLIC_SITE_URL` only after adding the custom HTTPS domain.

## 5. Supabase production setup

1. Create a separate Supabase production project. Keep its project URL and publishable key.
2. In **Authentication > URL Configuration**, initially set Site URL to the stable Vercel production URL, then replace it with the final custom HTTPS domain later.
3. Add the exact production callback URL ending in `/auth/callback`. Also add `http://localhost:3000/**`; add the approved Vercel preview wildcard only when preview auth is needed.
4. Keep email/password enabled. Leave `NEXT_PUBLIC_PHONE_AUTH_ENABLED=false` until a supported SMS provider, CAPTCHA, rate limits, E.164 input checks, and Afghan delivery have been tested. Enable it in Preview first, then Production after successful sign-in and verification checks.
5. Link the CLI only after confirming the project reference: `supabase link --project-ref <production-project-ref>`.

### Apply migrations safely

1. Take or confirm a database backup first.
2. Run `supabase db push --dry-run` and review the listed timestamped files in `supabase/migrations/`.
3. Run `supabase db push` only after review.
4. Run `pnpm supabase:types` against the intended database and commit generated type changes separately when schema changed.

Migrations are applied in filename order. Do not rename applied migration timestamps, edit an applied migration, use `supabase db reset` remotely, or add `--include-seed` to a production push. `supabase/seed.sql` is local sample data only and is not used by a normal `db push`.

### Retire automatic booking email

For an existing deployment that used automatic booking email, stop the scheduler and remove the deployed `dispatch-notifications` Supabase Edge Function before applying migration `20261229000100`. Remove the sender and scheduler secrets wherever they were configured. Keep a database backup if prior delivery records need to be retained. The migration removes the delivery queue and its history. Travelers check their booking status under Account, and administrators manage requests under Bookings. Supabase Auth still handles account confirmation and password reset.

### Load hosted demo data

For a populated demo environment, use `supabase/hosted-demo-seed.sql` in the Supabase SQL Editor after all migrations are applied. First create a test Auth user, copy its `public.profiles.id`, and replace the script placeholder. The script preserves Auth users and roles, seeds the catalog, valid map coordinates for every demo hotel and attraction, availability, all booking states, favorites, a completed-stay review, and inquiries. Seeded booking creation times are deliberately older than the five-minute production throttle window so all four workflow states can be loaded in one transaction. The script is safe to rerun when the selected user already has its seeded favorites. It cannot upload private Storage objects; upload licensed images through the administrator interface after seeding. Its cities and heritage entries are real, while accommodation, price, availability, contact, and review records are explicitly demo data and must not be treated as live inventory.

For a fuller catalog, run `supabase/hosted-expanded-demo-seed.sql` independently or after the base seed. Replace the one `REPLACE_WITH_EXISTING_PROFILE_UUID` value in its `SET` statement, even when both scripts use the same test user. Do not paste instructions or Markdown fences into the SQL Editor. The expanded seed adds five fictional accommodations and seven real attractions across Kandahar, Nangarhar, Ghazni, Helmand, Samangan, Bamyan, Ghor, Balkh, Herat, and Kabul. It also adds all booking states, two completed-stay reviews, favorites, inquiries, and availability blocks. Catalog inserts are rerunnable; fixed operational records are inserted once. Map coordinates are approximate discovery points and must not be used for navigation. Dari and Pashto seed copy requires native-speaker review before production use.

### Real hotel catalog

Run the full [Afghanistan hotel catalog SQL](../supabase/afghanistan-hotel-catalog.sql) after migrations, using the Supabase SQL Editor or `psql`. It imports 20 hotels across Kabul, Herat, Bamyan, Mazar-i-Sharif, Kandahar, Jalalabad, Fayzabad, and Ghazni. No test profile is required. Reruns preserve existing hotel records and administrator edits.

Imports are drafts by default. Review each hotel in **Admin → Hotels** and confirm the operating status, rates, guest limits, location, and booking arrangements before publishing. The required 1,000 AFN price and two-guest limit are seed fixtures. Listed star categories come from the sources below and may be self-reported. Dari and Pashto text needs native-speaker review. For a disposable demo database, change the `off` argument in `set_config('khawas.preview_hotel_catalog', 'off', true)` to `on` before the first import to enable public discovery and test booking flows. A rerun does not publish existing drafts.

The [AfghanTours hotel directory](https://afghantours.com/hotels/) identifies 19 of the hotels. Additional property references include [Kabul Taj Hotel](https://kabultajhotel.com/2025/05/16/welcome-back-to-kabul-taj-hotel-a-new-chapter-in-afghan-hospitality/), its [street address](https://www.booking.com/hotel/af/kabul-taj-kabol.html?lang=en), [Golden Star Hotel](https://www.pictureofafghanistan.com/hotel/m), and its [reported star category](https://hamkaar.com/en/company/golden-star-hotel-and-restaurant). Darya Expeditions lists [Khyber, Sadaf, NFC and Bamyan Royal](https://www.daryaexpeditions.com/private-tour/herat-kandahar-bamiyan-mazar/). The [Ghazni hotel reference](https://www.theglobetrottingdetective.com/afghanistan-ghazni-travel-guide/) distinguishes Ghazni's Taj Continental from the similarly named Kabul venue.

Four hotels have property-level map pins. The remaining records use their province and city for discovery. Sources for the pins are [Kabul Star](https://mapcarta.com/W220400405), [Kabul Grand](https://en.wikipedia.org/wiki/Kabul_Grand_Hotel), [Kabul Intercontinental](https://en.wikipedia.org/wiki/Hotel_Inter-Continental_Kabul), and [Spinghar Hotel](https://afghanistan.worldplaces.me/bars-in-jalalabad/25674627-spinghar-hotel-jalalabad.html).

Image-less hotels from this catalog and the existing hotel seeds use the WebP assets in `public/images/hotel-catalog`. Kabul Grand, Kabul Intercontinental, and Golden Star have verified archival property photos. The remaining covers depict their cities or nearby landmarks and are marked illustrative. The hotel detail page credits the photographer and links to the source and applicable license. Discovery, favorites, and booking history use the same cover mapping. Administrator-uploaded Storage images take precedence. Attraction fallbacks still use `public/images/extra-images`. See [image provenance](../public/images/LICENSES.md) for asset sources and usage terms.

### Create the single administrator safely

1. Create or invite the owner in **Authentication > Users**. Let them complete sign-up so the profile trigger creates `public.profiles`.
2. In the production SQL Editor, as the project owner, insert that existing user into `public.administrator_users`; use the user ID shown in Authentication, not an email typed by a visitor.
3. Verify one row and sign in as that person at `/en/admin`.
4. Do not expose the service-role key, create administrator users from the browser, or grant the role through public API access.

For the first administrator, `granted_by` may be `NULL`. Later grants should record the current administrator ID. The table has RLS and the application only checks membership server-side.

## 6. Storage and maps

| Area   | Production expectation                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Images | Migrations create private `hotel-images` and `attraction-images` buckets. Only administrators can upload; storage accepts JPEG, PNG, or WebP up to 8 MB and approved paths. Do not make buckets public. Listing cards, detail galleries, bookings, and saved places prefer signed Storage URLs and otherwise use stable local photographs. Local asset provenance and release requirements are documented in `public/images/LICENSES.md`. |
| Maps   | MapLibre loads OpenFreeMap Positron only after a visitor activates a map. No account or API key is required. Attribution must remain visible. Add verified latitude/longitude through the administrator coordinate picker or fields.                                                                                                                                                                                                      |

OpenFreeMap is a free external service without an SLA. A map outage must not block listing details or administrator saves: users keep an OpenStreetMap link and administrators keep the numeric coordinate fields. To replace the provider, set `NEXT_PUBLIC_MAP_STYLE_URL` to a compatible MapLibre style URL and add its exact origin to the CSP generation in `next.config.ts`. Maps send only public listing coordinates and normal browser request metadata; they never receive profile, booking, or inquiry data. `pnpm dev` and `pnpm build` prepare the locally served RTL shaping asset used for Dari and Pashto labels.

## 7. Vercel deployment and domains

1. Import the Git repository into Vercel. Framework: Next.js; install command: `pnpm install --frozen-lockfile`; build command: `pnpm build`.
2. Set the two public Supabase variables for Preview and Production. Optionally set `NEXT_PUBLIC_MAP_STYLE_URL`; otherwise OpenFreeMap Positron is used. Enable Vercel's system environment variables, then create a Preview deployment. A custom domain is not required.
3. In Vercel Domains, add the final domain and create the DNS record Vercel displays. Keep the Vercel-provided HTTPS certificate active; do not point users to plain HTTP.
4. Set the Vercel production branch to `main`. Merge only reviewed changes, then check `/en`, `/en/hotels`, sign-in, navigation sign-out, password reset, `/robots.txt`, and `/sitemap.xml`.

Vercel supplies `VERCEL_PROJECT_PRODUCTION_URL`, using a `vercel.app` domain when no custom domain exists. After adding a custom domain, set `NEXT_PUBLIC_SITE_URL` to that final HTTPS origin. Supabase callbacks use the current browser origin, so every production and permitted preview callback URL must be allowed in Supabase.

Before diagnosing a repeated build error, confirm the deployment log's commit matches the latest `main` commit. Redeploying an older commit repeats its old source errors even when newer fixes already exist in GitHub.

## 8. Release checklist

Before approving `release/v1.0.0`, use Node 22 and run `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm supabase:db:test`, `pnpm test:e2e`, and `pnpm build`. Review the three locales on mobile and desktop, including both RTL locales. Verify that anonymous navigation shows Sign in, authenticated navigation shows Sign out, and signing out returns to the localized home with Sign in restored. Activate a hotel and attraction map, verify attribution and fallback behavior, and test the administrator coordinate picker. Confirm the migration dry run, private storage policy behavior, auth callback URLs, Auth confirmation and password reset, Preview deployment, and backup/restore.

On a workstation without Playwright's bundled Chromium, set the temporary test-only `PLAYWRIGHT_EXECUTABLE_PATH` to an installed Chrome or Chromium executable. CI should continue using Playwright-managed browsers.

Create the first administrator only in the production SQL Editor for an existing Auth user, as described in section 5. Never grant the administrator role from browser code or expose a service-role key. Phone OTP is an accepted deferred capability until its provider acceptance checklist is complete; leave `NEXT_PUBLIC_PHONE_AUTH_ENABLED=false` until then.

## 9. Daily operation

### Account settings

Signed-in users can open Account from desktop or mobile navigation. Administrators also see an Administration link.


Open Account → Account settings, or use the settings link on the administrator dashboard. All signed-in accounts can edit their profile and browser theme. Administrators see business review access; active businesses see their business account and hotel requests; travelers see saved places and the business application. Business expiry or revocation returns the page to traveler options. The theme is stored in the current browser. Dari and Pashto wording requires native-speaker review.

### Travelers

Choose a language and filter the hotel directory by name, location, price or stars. On a hotel’s detail page, select dates in the calendar or enter them directly, then choose the guest count. Sign-in and registration return you to the selected stay. The estimated total uses the listed nightly price. Submit the request and follow its status in Account. Confirmed stays are paid at the property. Travelers can save hotels, review completed stays and use Contact for questions. The global navigation validates the Supabase session on the server: anonymous visitors see Sign in, while authenticated visitors see a localized Sign out form on desktop and mobile. A successful sign-out clears the Auth session and returns to the localized home; failures remain on the current page with an accessible localized error.

### Administrator

Open `/{locale}/admin/hotels` and add a draft. Complete English, Dari and Pashto content, select the city, set the rates and capacity, and choose the amenities. Use the map picker to enter coordinates. Upload approved JPEG, PNG or WebP photos up to 4 MB with a description in each language. Edit the display position or select a cover. Preview works on drafts through the administrator session. Publish after all three translations and at least one photo are ready.

Open Availability from the hotel editor to add, edit or remove unavailable dates. Checkout is the first date outside the selected range. A confirmed stay blocks the listing for each night, and the database checks availability again when the administrator confirms a request. Use Bookings to confirm, reject with a traveler-visible reason, or complete a confirmed stay on or after checkout day. Use Inquiries for contact messages.

Apply Supabase migration `20261229000200` to preview before testing the new admin workflows, then apply it before the production app update. It adds the hotel save, publishing, and image metadata RPCs and updates the booking transition trigger. Existing Supabase URLs, keys and storage buckets apply. For a deployed preview or a local production build, set `PLAYWRIGHT_BASE_URL` to run the browser suite against that server.

### Brand and content changes

| Change                             | File or place                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Brand name/navigation/footer words | `messages/*.json` under `Navigation` and `Footer`.                                                     |
| Logo lockup                        | `src/components/layout/brand.tsx` with `public/images/brand/khawas-mark.png`.                          |
| Browser/app icon                   | `src/app/favicon.ico` and the icon metadata in `src/app/[locale]/layout.tsx`.                          |
| Homepage hero/illustrations        | `public/images/`; record source, license, and attribution requirements in `public/images/LICENSES.md`. |
| Brand and status colors            | Semantic tokens at the top of `src/app/globals.css`; change tokens, not scattered component colors.    |
| Interface text/translations        | Matching keys in all `messages/*.json` files; retain `fa`/`ps` RTL support.                            |
| Contact form behavior              | `src/app/[locale]/(public)/contact/page.tsx` and `src/components/trust/contact-form.tsx`.              |

The homepage travel portal keeps its interaction isolated in `src/components/home/hero-journey-artifact.tsx`. Preserve the static optimized image, attraction link, keyboard focus treatment, touch behavior, and reduced-motion fallback when changing it; do not replace it with a heavy 3D runtime for a decorative effect.

Khawas uses a symbol-only arch, mountain, route, and sun mark so the accompanying wordmark remains searchable and accurately localized as native text. Keep the generated mark decorative inside the labeled home link, preserve its transparent background and aspect ratio, and update English, Dari, and Pashto brand strings together. The Dari and Pashto brand wording requires native-speaker review before release.

Light and dark palettes are paired semantic-token sets in `src/app/globals.css`. The pre-hydration script in the locale layout prevents a wrong-theme flash, and `src/components/layout/theme-toggle.tsx` persists an explicit visitor choice in local storage plus a same-site cookie. With no explicit choice, the operating-system preference is used. When adding a surface or state, use an existing semantic token and verify contrast in both themes; do not add page-specific dark-mode colors.
| Map provider | `src/components/discovery/map-embed.tsx` and `next.config.ts`. |

## 10. Recovery and maintenance

| Situation                | Safe response                                                                                                                                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Failed Vercel deployment | Use Vercel Deployments to promote the last known-good deployment. Then fix and redeploy from Git; do not edit production files in the browser.                                                                                                      |
| Failed migration         | Stop the rollout, restore from the pre-change backup if data changed, and create a new corrective migration. Do not edit or rerun a partially applied file blindly. Use `supabase migration repair` only after understanding the migration history. |
| Database backup          | Enable and verify the plan’s point-in-time/daily backup capability before launch. Periodically test restore into a separate project.                                                                                                                |
| Storage backup           | Private bucket files are not covered by a SQL-only export. Schedule a secure object copy/export and test restoring a sample image plus its database reference.                                                                                      |
| Dependency updates       | Create a branch, update with pnpm, review lockfile and release notes, run all checks, deploy Preview, then merge. Apply security updates promptly.                                                                                                  |
| Basic security           | Review administrators, Auth redirect URLs, Vercel and Supabase access, DNS, and secrets quarterly. Rotate secrets after staff changes or suspected exposure.                                                                                        |

## 11. Checks and common problems

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm supabase:db:test`, `pnpm test:e2e`, and `pnpm build` under Node 22 after `pnpm install --frozen-lockfile`.

When a typed Supabase query switches between related tables, keep each table paired with its literal foreign-key column inside the same narrowed branch. Independent table and column unions can fail the production TypeScript check even when both runtime combinations are valid.

| Problem                                         | Likely fix                                                                                                             |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Build says a public production value is missing | Add both required public Supabase values in the relevant Vercel environment and redeploy.                              |
| Public pages report `is_administrator` denied   | Apply all migrations; RLS requires the narrowly scoped grants in migration `20260717000800`.                           |
| Auth email returns to the wrong page            | Correct Site URL and allowed `/auth/callback` URLs in Supabase.                                                        |
| `/en/admin` redirects to Account                | The signed-in user is not in `administrator_users`; grant safely through the SQL Editor.                               |
| Image upload fails                              | Check administrator membership, private bucket policies, the 4 MB form limit, image format, and required path pattern. |
| Map is empty                                    | Add valid latitude and longitude; OpenStreetMap needs no key.                                                          |
| Local build fails on Node 24                    | Use Node 22; the local Next Intl SWC plugin is not compatible with the recorded Node 24 environment.                   |

## 12. Phase history and glossary

| Phase                  | Major result                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------- |
| Foundation             | Locale-aware Next.js, Supabase schema/RLS, storage, and local seed scaffolding.        |
| Discovery              | Database-backed localized catalog, search, filters, maps, gallery, and SEO.            |
| Booking and admin      | Request-to-book, booking states, secure management, availability, and dashboard.       |
| Trust                  | Favorites, completed-stay reviews, and contact inquiries.                              |
| Hardening              | CI, headers, robots/sitemap, upload limits, booking throttle, and recovery safeguards. |
| Deployment preparation | Production validation and beginner operating runbooks.                                 |

**Callback**: the URL that finishes email confirmation or password recovery. **Migration**: a versioned database change. **RLS**: database rules that decide which rows a person may access. **Preview deployment**: a private Vercel build for checking a branch before production.

### Administrator-created accounts

After applying migration `20261229000400`, configure `SUPABASE_SERVICE_ROLE_KEY` only on the server. An administrator can create a regular or business account in Account settings. The supplied email is marked confirmed and the administrator must share the password securely. If business access and cleanup both fail, remove or resolve the partially created user in Supabase Auth. Test this flow in a staging project before deployment; Dari and Pashto copy needs native-speaker review.
