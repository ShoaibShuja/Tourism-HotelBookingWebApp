# Version 1.0.0 Release Remediation

## Goal

Resolve release-audit findings without expanding the product contract, then produce repeatable release evidence.

## Scope

- Gate SMS authentication until a verified provider is explicitly enabled.
- Localize administrator controls and inquiry management.
- Add regression coverage and release CI gates for browser and database policies.
- Reconcile release documentation and operational checklist.

## Constraints

- No remote migration, deployment, DNS, credential, tag, or merge operation without passing release gates.
- Preserve the request-to-book, single-administrator, pay-at-property product contract.

## Acceptance

- All automated checks pass on Node 22 with a frozen lockfile and a local Supabase test instance.
- English, Dari, and Pashto management flows contain no hard-coded production UI copy.
- Phone OTP is unavailable unless its operational prerequisites are configured and documented.
