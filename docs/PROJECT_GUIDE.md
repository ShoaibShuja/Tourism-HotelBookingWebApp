# Project Guide

## Overview

This project will be a multilingual Afghan tourism and hotel booking web application. Travelers can discover hotels and attractions, request a booking, and pay at the property. An administrator manages all listings and requests.

## Included and excluded features

Included: hotel and attraction discovery, search/filtering, localized detail pages, request-to-book, availability, account profiles, favorites, completed-stay reviews, inquiries, email notifications, and one administrator dashboard.

Excluded: online payments, hotel-owner accounts, multi-tenancy, advanced roles, currency conversion, dynamic pricing, recommendations, chat, native apps, OTA sync, loyalty, blog/CMS, push notifications, and listing approval workflows.

## Technology summary

Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Supabase, next-intl, and Vercel will form the core. The current starter uses npm. The planned locales are English, Dari, and Pashto.

## Folder guide

- `app/`: application routes and UI (currently the starter application).
- `public/`: public static assets.
- `.agent/plans/`: accepted implementation plans.
- `docs/`: owner/developer documentation.
- `PROJECT_STATE.md`: current work state and next action.

## Local setup

1. Install a supported Node.js version.
2. Run `npm install`.
3. Copy the future `.env.example` to `.env.local` and enter the required values.
4. Run `npm run dev` and open the displayed local address.

## Environment configuration

No environment file is required at bootstrap. Supabase, email, and map configuration will be documented in `.env.example` once those integrations exist. Never commit `.env.local` or real credentials.

## User and administrator manuals

These workflows will be added with their related features. The intended traveler flow is: select language, search a destination, view a listing, request dates, then receive a booking-status email. The intended administrator flow is: sign in, manage listings/availability, and approve, reject, or complete eligible bookings.

## Branding, content, maps, database, and storage

Design tokens, translations, contact details, image procedures, map configuration, Supabase schema/storage, backups, recovery, and maintenance instructions will be documented as each area is implemented.

## Deployment and troubleshooting

The target host is Vercel. Deployment, backups, recovery, common problems, glossary, and phase history will be expanded as infrastructure and features are added.

## Change history

- 2026-07-16: Project product and engineering contract bootstrapped.
