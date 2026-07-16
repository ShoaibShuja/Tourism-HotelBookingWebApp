# Afghan Tourism and Hotel Booking System

## Product contract

Build a fast, trustworthy, responsive tourism and hotel booking application for Afghanistan. Keep the interface calm, minimal, welcoming, accessible, mobile-first, and low-bandwidth friendly. Primary light-mode colors are Forest Green and Cream, expressed through semantic design tokens only. Use restrained Afghan influence; avoid clutter, carousels, generic dashboards, excessive cards, gradients, shadows, and animation.

Required: public hotel/attraction discovery; filtering; localized details, photos, maps, amenities, availability, reviews, favorites; request-to-book and pay-at-property messaging; booking states `pending`, `confirmed`, `rejected`, `completed`; user booking history; one secure administrator dashboard for listings, images, pricing, amenities, blocks, bookings, completion, and basic statistics; completed-stay reviews; contact inquiries; booking/status email notifications.

Excluded: payments, owner/partner accounts, multi-tenancy, complex RBAC, currency conversion, dynamic pricing, AI recommendations, chat, native apps, OTA sync, Elasticsearch/Algolia, loyalty, blog/CMS, push notifications, listing approvals, owner audit logs.

## Technology and localization

- Next.js (App Router), strict TypeScript, Tailwind, shadcn/ui, React Hook Form, Zod, Supabase (Postgres/Auth/Storage/API/RLS/Edge Functions), Vercel, simple Mapbox or Google Maps Embed, next-intl, Resend or Supabase SMTP.
- Use the established package manager consistently (currently npm lockfile); do not replace mandated technology without documented reason and approval.
- Locales: `en` LTR, `fa` RTL (Dari), `ps` RTL. Keep UI strings out of components, use locale-aware dates/numbers, no concatenated translation fragments or English-only production routes. Flag uncertain translations for review.

## Security and engineering

- Prefer Server Components; use Client Components and React Context only when needed.
- Validate external input with Zod at server boundaries. Keep secrets and privileged Supabase operations server-side. Never log or commit secrets or sensitive personal data.
- RLS is primary authorization. Enforce public active-listing access; user-only profile, booking, and favorite access; completed-booking review eligibility; administrator management; secure storage; private inquiries; immutable privilege assignment; and transactional availability rechecks on confirmation.
- Use database constraints/functions for booking invariants, typed domain/database models, structured safe errors, environment validation, and `.env.example`.
- Before code changes, read relevant `node_modules/next/dist/docs/` guidance. Keep modules cohesive; avoid `any`, unsafe assertions, duplicated schemas, silent errors, needless abstractions/dependencies.

## Quality and workflow

- A feature requires success, failure/empty states, server and RLS authorization, responsive and three-locale checks, keyboard/focus/accessibility checks, relevant tests, lint/typecheck/tests/build, and documentation updates.
- Establish unit, component, integration, RLS, accessibility, and Playwright coverage. Use focused checks while iterating, then full checks before handoff.
- `main` is production and `develop` integration. Branch from current `develop` using focused prefixes. Conventional Commits only; never force-push or auto-merge. Inspect `git status` first; preserve unrelated changes. Push only when an origin exists.
- At each build-task completion update `PROJECT_STATE.md`, relevant `docs/PROJECT_GUIDE.md`, and `CHANGELOG.md`; report implementation, changed files, database/environment changes, actual validation results, branch/commits, risks, and next step.

## Durable memory

At thread start, read this file, `PROJECT_STATE.md`, relevant guide/plan sections, Git status, and recent commits. Use targeted search. Keep `PROJECT_STATE.md` under 250 lines. Store accepted plans in `.agent/plans/` and follow `.agent/PLANS.md`.

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes. APIs, conventions, and file structure may differ from prior releases. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code and heed deprecation notices.
<!-- END:nextjs-agent-rules -->
