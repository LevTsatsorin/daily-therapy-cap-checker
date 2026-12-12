---
paths:
  - "src/**"
  - "e2e/**"
---

# Code style

Enforced by ESLint (`id-length`, `func-style`, `prefer-arrow-callback`); `pnpm verify` fails otherwise.

- Every function is an arrow-function `const`, React components included. No `function` declarations.
- No one-letter names anywhere: callbacks, loop indexes, destructuring and regex matches included. Name the thing (`day`, `plan`, `index`, `match`), with glossary terms for domain things.
- Imports are absolute: `@/…` for `src`, `@data/…` for the sample file. No `./` or `../`. Another module is imported only through its index: `@/sessions`, `@/daily-cap`, `@/report`, never deeper; inside a module its own files are imported by full path (`@/sessions/csv`).
- Import groups, one blank line between them: `react`, third-party packages, `@/…` and `@data/…`, styles (`*.css`). `eslint --fix` sorts them (`simple-import-sort`).
- Each React component has a named props type right above it (`SummaryProps`) and is typed as `FC<SummaryProps>`, with `import type { FC } from 'react'`, or `type FC` inside the file's existing `react` import when it also imports hooks. One `react` import line per file. No `import React`.
- A fixed value (a column name, a label, a service, a status, a not-counted reason) that occurs more than once in `src` outside `tests/` is declared once as a constant and read from it everywhere. Same value means same meaning (renaming one would mean renaming the other): values that only happen to be equal (a cap shared by several plans, an element id that equals a column name) stay separate. Not covered: HTML and ARIA attribute values, Intl options, and members of a TypeScript literal union the compiler checks. Sets of such values are objects `as const` with the type derived from them; no `enum`. Tests may write the expected text as a literal: that is the independent check.
- Unit tests live in the module's `tests/` folder (`src/sessions/tests`, `src/daily-cap/tests`, `src/report/tests`), never next to the code. End-to-end tests live in `e2e/`.
- Comments in English only, and only where the code cannot say it.
