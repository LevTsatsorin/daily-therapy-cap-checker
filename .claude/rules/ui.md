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
