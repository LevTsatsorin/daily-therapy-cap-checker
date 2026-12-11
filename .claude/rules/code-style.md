---
paths:
  - "src/**"
  - "e2e/**"
---

# Code style

Enforced by ESLint (`id-length`, `func-style`, `prefer-arrow-callback`); `pnpm verify` fails otherwise.

- Every function is an arrow-function `const`, React components included. No `function` declarations.
- No one-letter names anywhere: callbacks, loop indexes, destructuring and regex matches included. Name the thing (`day`, `plan`, `index`, `match`), with glossary terms for domain things.
- Unit tests live in the module's `tests/` folder (`src/sessions/tests`, `src/daily-cap/tests`, `src/report/tests`), never next to the code. End-to-end tests live in `e2e/`.
- Comments in English only, and only where the code cannot say it.
