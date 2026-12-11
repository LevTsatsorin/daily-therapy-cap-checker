---
paths:
  - "src/sessions/**"
  - "src/daily-cap/**"
---

# Counting logic

Behaviour is fixed in `openspec/changes/add-daily-cap-check/specs/` (`session-import`, `daily-cap-check`); why in `docs/adr/0004`. Do not restate it here; implement it.

- Pure functions: no `Date`, clock, randomness, `fetch`, DOM, React, module-level mutable state.
- Time = integer minute of day; money = integer cents; dates = `YYYY-MM-DD` strings. No floats; formatting belongs in `src/report`.
- Cap rules and hourly rate only in `src/daily-cap/rules.ts`; no plan name, cap value or rate elsewhere except tests.
- `sessions` imports nothing; `daily-cap` imports only `sessions`, via its `index.ts`.
- Test first: write the test from the spec scenario, named after it, and see it fail.
- Fixtures typed as `Session`, built with one helper, no `as` casts. No `any`, no `!`.
- Changed golden number = behaviour change: update spec and `docs/data-findings.md` in the same PR, confirm with `scripts/explore_sessions.py`.
