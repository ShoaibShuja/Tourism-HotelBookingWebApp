# Execution Plan Rules

Use a plan for phases, cross-cutting work, migrations, security changes, and refactors.

- Name files `YYYY-MM-DD-<scope>.md` in `.agent/plans/`.
- State goal, scope, exclusions, assumptions, affected areas, ordered implementation steps, database/RLS impact, tests, rollout/rollback, risks, and acceptance criteria.
- Keep plans implementation-ready and concise. Record significant decisions in `PROJECT_STATE.md` when accepted.
- Do not execute scope-expanding changes without approval.
