---
paths:
  - "src/report/**"
---

# Screen

Behaviour is fixed in `openspec/changes/add-daily-cap-check/specs/over-cap-report`; no-server decision in `docs/adr/0003`.

- No counting or cap-rule logic in components: call `daily-cap`, render the result.
- Reader is a scheduler. Glossary terms, no CPT codes or "units"; durations as "1 h 15 min", times as `HH:MM`.
- Native elements first: `<table>`, `<details>`, `<input type="file">`, `<select>`. No component library.
- Every control has a visible label and works by keyboard. State never by colour alone.
- No network calls, storage, analytics or third-party scripts.
- Layout: `index.tsx` is the module's public entry (state, page layout, composition); one component per file in `components/`; styles in `styles/` as vanilla-extract `*.css.ts`, one per component, imported by name; theme variables and the shared visually-hidden class only in `styles/theme.css.ts`; pure formatting in `format.ts`; unit tests in `tests/`.
