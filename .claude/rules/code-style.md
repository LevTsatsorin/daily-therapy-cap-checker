---
paths:
  - "src/**"
  - "e2e/**"
---

# Code style

Enforced by ESLint (`id-length`, `func-style`, `prefer-arrow-callback`); `pnpm verify` fails otherwise.

- Every function is an arrow-function `const`, React components included. No `function` declarations.
- No one-letter names anywhere: callbacks, loop indexes, destructuring and regex matches included. Name the thing (`day`, `plan`, `index`, `match`), with glossary terms for domain things.
- Tests sit next to the code. No folders by file type (`tests/`, `types/`, `styles/`).
- `src/report`: one component per file with its own CSS Module; theme variables in one global file; `index.tsx` is the module's public entry.
- Comments in English only, and only where the code cannot say it.
