# Project Guide

## 1. What this application is

This is a three-language (`en`, `fa`, `ps`) website for finding Afghan hotels and attractions. Travelers can create an account, save favorites, request a stay, pay at the property, view booking history, review completed stays, and send an inquiry. One administrator manages the catalog, images, availability, bookings, and inquiries.

It deliberately does **not** take payments, provide hotel-owner accounts, chat, currency conversion, dynamic prices, loyalty, a blog, or mobile apps.

## 2. Folder guide

| Path                          | Purpose                                                       |
| ----------------------------- | ------------------------------------------------------------- |
| `src/app`                     | Pages, routes, server actions, metadata, and global styles.   |
| `src/components`              | Reusable public, booking, admin, and form interface pieces.   |
| `messages`                    | English, Dari, and Pashto interface text.                     |
| `src/lib`                     | Supabase clients, schemas, repositories, formatting, and SEO. |
| `supabase/migrations`         | Ordered database and security changes.                        |
| `supabase/functions`          | The scheduled booking-notification sender.                    |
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

Set public values in Vercel for **Production and Preview**. Put Edge Function secrets only in Supabase. Never commit `.env.local` or real values.

| Variable                               | Visibility                           | Where it comes from                           | Use                                                                            |
| -------------------------------------- | ------------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                 | Public, optional on Vercel           | Final custom HTTPS domain                     | Overrides the Vercel-generated URL for canonical URLs, sitemap, and robots.    |
| `NEXT_PUBLIC_SUPABASE_URL`             | Public                               | Supabase Dashboard: Connect or Settings > API | Browser/server connection to this project.                                     |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public                               | Supabase Dashboard: Connect or Settings > API | Browser/server public API access.                                              |
| `NEXT_PUBLIC_PHONE_AUTH_ENABLED`       | Public                               | Set `true` only after SMS acceptance          | Keeps phone OTP hidden unless the configured provider is ready for production. |
| `NEXT_PUBLIC_MAP_STYLE_URL`            | Public, optional                     | OpenFreeMap or compatible style URL           | Overrides the free OpenFreeMap Positron style used by interactive maps.        |
| `SUPABASE_URL`                         | Server-only, supplied by Supabase    | Deployed Edge Function runtime                | Function connection URL; do not set it in Vercel.                              |
| `SUPABASE_SERVICE_ROLE_KEY`            | Server-only, Edge Function           | Supabase Dashboard: Settings > API            | Lets the notification function process its outbox.                             |
| `RESEND_API_KEY`                       | Server-only, Edge Function           | Resend: API Keys                              | Sends booking emails.                                                          |
| `RESEND_FROM_EMAIL`                    | Server-only, Edge Function           | A mailbox on a verified Resend domain         | The visible sender, such as `Bookings <bookings@example.com>`.                 |
| `ADMIN_NOTIFICATION_EMAIL`             | Server-only, Edge Function           | Owner-controlled inbox                        | Receives new-booking alerts.                                                   |
| `NOTIFICATION_CRON_SECRET`             | Server-only, Edge Function/scheduler | Generate a long random secret                 | Authorizes the scheduler call.                                                 |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`   | Server-only, optional                | Generate once                                 | Needed only for multiple self-hosted Next.js instances, not normal Vercel use. |

Production builds require the two public Supabase values. Until a custom domain exists, canonical URLs use Vercel's generated production URL. Set `NEXT_PUBLIC_SITE_URL` only after adding the custom HTTPS domain. The app intentionally has no Vercel service-role or Resend value; the blank secret entries in `.env.example` document the separate Supabase Edge Function configuration.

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

### Load hosted demo data

For a populated demo environment, use `supabase/hosted-demo-seed.sql` in the Supabase SQL Editor after all migrations are applied. First create a test Auth user, copy its `public.profiles.id`, and replace the script placeholder. The script preserves Auth users and roles, seeds the catalog, valid map coordinates for every demo hotel and attraction, availability, all booking states, favorites, a completed-stay review, inquiries, and non-deliverable notification history. Seeded booking creation times are deliberately older than the five-minute production throttle window so all four workflow states can be loaded in one transaction. The script is safe to rerun when the selected user already has its seeded favorites. It cannot upload private Storage objects; upload licensed images through the administrator interface after seeding. Its cities and heritage entries are real, while accommodation, price, availability, contact, and review records are explicitly demo data and must not be treated as live inventory.

For a fuller catalog, run `supabase/hosted-expanded-demo-seed.sql` independently or after the base seed. Replace the one `REPLACE_WITH_EXISTING_PROFILE_UUID` value in its `SET` statement, even when both scripts use the same test user. Do not paste instructions or Markdown fences into the SQL Editor. The expanded seed adds five fictional accommodations and seven real attractions across Kandahar, Nangarhar, Ghazni, Helmand, Samangan, Bamyan, Ghor, Balkh, Herat, and Kabul. It also adds all booking states, two completed-stay reviews, favorites, inquiries, availability blocks, and non-deliverable notification history. Catalog inserts are rerunnable; fixed operational records are inserted once. Map coordinates are approximate discovery points and must not be used for navigation. Dari and Pashto seed copy requires native-speaker review before production use.

Seeded listings without private Storage images use the local photographs in `public/images/extra-images`. Exact filename matches are assigned to their destination; fictional hotels and unmatched places use stable representative Afghanistan travel scenes. These application fallbacks cover discovery cards, detail galleries, favorites, and booking history. Administrator-uploaded licensed images remain authoritative when present. Verify the provenance requirements in `public/images/LICENSES.md` before production release.

### Create the single administrator safely

1. Create or invite the owner in **Authentication > Users**. Let them complete sign-up so the profile trigger creates `public.profiles`.
2. In the production SQL Editor, as the project owner, insert that existing user into `public.administrator_users`; use the user ID shown in Authentication, not an email typed by a visitor.
3. Verify one row and sign in as that person at `/en/admin`.
4. Do not expose the service-role key, create administrator users from the browser, or grant the role through public API access.

For the first administrator, `granted_by` may be `NULL`. Later grants should record the current administrator ID. The table has RLS and the application only checks membership server-side.

## 6. Storage, maps, and email

| Area   | Production expectation                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Images | Migrations create private `hotel-images` and `attraction-images` buckets. Only administrators can upload; storage accepts JPEG, PNG, or WebP up to 8 MB and approved paths. Do not make buckets public. Listing cards, detail galleries, bookings, and saved places prefer signed Storage URLs and otherwise use stable local photographs. Local asset provenance and release requirements are documented in `public/images/LICENSES.md`. |
| Maps   | MapLibre loads OpenFreeMap Positron only after a visitor activates a map. No account or API key is required. Attribution must remain visible. Add verified latitude/longitude through the administrator coordinate picker or fields.                                                                                                                                                                                                      |
| Email  | Verify the sender domain in Resend, configure its DNS records, and use a sender on that verified domain. Set Edge Function secrets in Supabase.                                                                                                                                                                                                                                                                                           |

To deploy notifications: install/log in to the Supabase CLI, set the five Edge Function secrets in the dashboard or with a gitignored env file, then run `supabase functions deploy dispatch-notifications`. `supabase/config.toml` deliberately disables gateway JWT validation for this function because its handler requires `Authorization: Bearer <NOTIFICATION_CRON_SECRET>` instead. Configure one trusted scheduler to call the function on a regular interval with that exact header. Do not expose the URL or secret in client code.

OpenFreeMap is a free external service without an SLA. A map outage must not block listing details or administrator saves: users keep an OpenStreetMap link and administrators keep the numeric coordinate fields. To replace the provider, set `NEXT_PUBLIC_MAP_STYLE_URL` to a compatible MapLibre style URL and add its exact origin to the CSP generation in `next.config.ts`. Maps send only public listing coordinates and normal browser request metadata; they never receive profile, booking, or inquiry data. `pnpm dev` and `pnpm build` prepare the locally served RTL shaping asset used for Dari and Pashto labels.

## 7. Vercel deployment and domains

1. Import the Git repository into Vercel. Framework: Next.js; install command: `pnpm install --frozen-lockfile`; build command: `pnpm build`.
2. Set the two public Supabase variables for Preview and Production. Optionally set `NEXT_PUBLIC_MAP_STYLE_URL`; otherwise OpenFreeMap Positron is used. Enable Vercel's system environment variables, then create a Preview deployment. A custom domain is not required.
3. In Vercel Domains, add the final domain and create the DNS record Vercel displays. Keep the Vercel-provided HTTPS certificate active; do not point users to plain HTTP.
4. Set the Vercel production branch to `main`. Merge only reviewed changes, then check `/en`, `/en/hotels`, sign-in, navigation sign-out, password reset, `/robots.txt`, and `/sitemap.xml`.

Vercel supplies `VERCEL_PROJECT_PRODUCTION_URL`, using a `vercel.app` domain when no custom domain exists. After adding a custom domain, set `NEXT_PUBLIC_SITE_URL` to that final HTTPS origin. Supabase callbacks use the current browser origin, so every production and permitted preview callback URL must be allowed in Supabase.

Before diagnosing a repeated build error, confirm the deployment log's commit matches the latest `main` commit. Redeploying an older commit repeats its old source errors even when newer fixes already exist in GitHub.

## 8. Release checklist

Before approving `release/v1.0.0`, use Node 22 and run `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm supabase:db:test`, `pnpm test:e2e`, and `pnpm build`. Review the three locales on mobile and desktop, including both RTL locales. Verify that anonymous navigation shows Sign in, authenticated navigation shows Sign out, and signing out returns to the localized home with Sign in restored. Activate a hotel and attraction map, verify attribution and fallback behavior, and test the administrator coordinate picker. Confirm the migration dry run, private storage policy behavior, auth callback URLs, Preview deployment, email delivery, backup/restore, and trusted notification scheduler.

On a workstation without Playwright's bundled Chromium, set the temporary test-only `PLAYWRIGHT_EXECUTABLE_PATH` to an installed Chrome or Chromium executable. CI should continue using Playwright-managed browsers.

Create the first administrator only in the production SQL Editor for an existing Auth user, as described in section 5. Never grant the administrator role from browser code or expose a service-role key. Phone OTP is an accepted deferred capability until its provider acceptance checklist is complete; leave `NEXT_PUBLIC_PHONE_AUTH_ENABLED=false` until then.

## 9. Daily operation

### Travelers

Choose a language, search hotels or attractions, open a detail page, choose valid dates, sign in, and request a stay. A request is not a payment or confirmation. Travelers can see status under Account, save favorites, review completed stays, and use Contact for questions. The global navigation validates the Supabase session on the server: anonymous visitors see Sign in, while authenticated visitors see a localized Sign out form on desktop and mobile. A successful sign-out clears the Auth session and returns to the localized home; failures remain on the current page with an accessible localized error.

### Administrator

Open `/{locale}/admin`. Add a hotel or attraction as a draft, complete English/Dari/Pashto text, select city, and enter coordinates. Hotels also need price, guest limit, rating, and amenities. Upload approved images, preview the listing, then activate it. Use Availability to block dates; use Bookings to confirm, reject with a reason, or complete a confirmed stay. Review Inquiries and the notification outbox in Supabase when emails need attention.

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
| Email sender/alerts | Supabase Edge Function secrets, `supabase/functions/dispatch-notifications/index.ts`, and Resend. |

## 10. Recovery and maintenance

| Situation                | Safe response                                                                                                                                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Failed Vercel deployment | Use Vercel Deployments to promote the last known-good deployment. Then fix and redeploy from Git; do not edit production files in the browser.                                                                                                      |
| Failed migration         | Stop the rollout, restore from the pre-change backup if data changed, and create a new corrective migration. Do not edit or rerun a partially applied file blindly. Use `supabase migration repair` only after understanding the migration history. |
| Failed emails            | Inspect `notification_outbox` for `failed` status and `last_error_code`; confirm function secrets, verified sender domain, scheduler header, and Resend logs. The function retries up to five times.                                                |
| Database backup          | Enable and verify the plan’s point-in-time/daily backup capability before launch. Periodically test restore into a separate project.                                                                                                                |
| Storage backup           | Private bucket files are not covered by a SQL-only export. Schedule a secure object copy/export and test restoring a sample image plus its database reference.                                                                                      |
| Dependency updates       | Create a branch, update with pnpm, review lockfile and release notes, run all checks, deploy Preview, then merge. Apply security updates promptly.                                                                                                  |
| Basic security           | Review administrators, Auth redirect URLs, Vercel/Supabase/Resend access, DNS, secrets, and failed email records quarterly. Rotate secrets after staff changes or suspected exposure.                                                               |

## 11. Checks and common problems

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm supabase:db:test`, `pnpm test:e2e`, and `pnpm build` under Node 22 after `pnpm install --frozen-lockfile`.

When a typed Supabase query switches between related tables, keep each table paired with its literal foreign-key column inside the same narrowed branch. Independent table and column unions can fail the production TypeScript check even when both runtime combinations are valid.

| Problem                                         | Likely fix                                                                                                      |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Build says a public production value is missing | Add both required public Supabase values in the relevant Vercel environment and redeploy.                       |
| Public pages report `is_administrator` denied   | Apply all migrations; RLS requires the narrowly scoped grants in migration `20260717000800`.                    |
| Auth email returns to the wrong page            | Correct Site URL and allowed `/auth/callback` URLs in Supabase.                                                 |
| `/en/admin` redirects to Account                | The signed-in user is not in `administrator_users`; grant safely through the SQL Editor.                        |
| Image upload fails                              | Check administrator membership, private bucket policies, 8 MB maximum, image format, and required path pattern. |
| Map is empty                                    | Add valid latitude and longitude; OpenStreetMap needs no key.                                                   |
| Email stays pending/failed                      | Check scheduler, function deployment, secrets, verified Resend sender, and outbox error code.                   |
| Local build fails on Node 24                    | Use Node 22; the local Next Intl SWC plugin is not compatible with the recorded Node 24 environment.            |

## 12. Phase history and glossary

| Phase                  | Major result                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------- |
| Foundation             | Locale-aware Next.js, Supabase schema/RLS, storage, and local seed scaffolding.        |
| Discovery              | Database-backed localized catalog, search, filters, maps, gallery, and SEO.            |
| Booking and admin      | Request-to-book, booking states, secure management, availability, and dashboard.       |
| Trust                  | Favorites, reviews, inquiries, notification outbox, and Resend function.               |
| Hardening              | CI, headers, robots/sitemap, upload limits, booking throttle, and recovery safeguards. |
| Deployment preparation | Production validation and beginner operating runbooks.                                 |

**Callback**: the URL that finishes email confirmation or password recovery. **Migration**: a versioned database change. **RLS**: database rules that decide which rows a person may access. **Edge Function**: server code hosted by Supabase. **Outbox**: durable email work waiting to be sent. **Preview deployment**: a private Vercel build for checking a branch before production.
