## Context

Empty repository. Motivation: `proposal.md`. Behaviour: `specs/`. Decisions that are hard to reverse: `docs/adr/`. Terms: `GLOSSARY.md`. Code rules: `.claude/rules/`. This file says only how the pieces fit.

Capacity calculations and C4 diagrams are omitted: one static page, a handful of users.

## Goals / Non-Goals

**Goals:**

- One module per capability, each testable without the others.
- A change to a plan's cap, its counted services or the hourly rate is an edit to one file plus a test.

**Non-Goals:**

- Abstractions for plans, rule types or data sources we have not seen.
- Component tests in a simulated browser. Unit tests cover logic; one end-to-end test covers the screen.

## Decisions

**D1. Three modules, one direction.**

```
src/
  sessions/    CSV text -> { missingColumns, sessions, leftOutRows } spec: session-import
  daily-cap/   sessions + rules -> day results        spec: daily-cap-check
  report/      React screen                           spec: over-cap-report
  main.tsx     wires the three; imports data/sessions.csv as text
```

`report` → `daily-cap` → `sessions`, through each module's `index.ts` only, enforced by a lint rule. Alternative: layers (`utils/`, `components/`). Rejected: layers hide the business boundary and make an agent load the whole tree.

Imports are absolute through the `@/` alias for `src` (`@/sessions`, `@/daily-cap`, `@/report`); relative imports are banned by the same lint rule. Inside a module, unit tests sit in `tests/`. `report` keeps `index.tsx` as its entry, one component per file in `components/`, and styles in `styles/` as vanilla-extract `*.css.ts` files with the theme in `styles/theme.css.ts` (`docs/adr/0005`).

**D2. Data shapes.**

```ts
type Service = 'Direct therapy' | 'Supervision' | 'Group session' | 'Parent training'
type Session = { sessionId; date /* 'YYYY-MM-DD' */; clientId; plan; service: Service;
                 providerId; providerRole; start /* minute of day */; end; status: string }
type CapRule = { capMinutes: number | null /* null = no daily cap */; countedServices: readonly Service[] }
type DayResult = { date; clientId; plan; capMinutes: number; countedMinutes; overMinutes; overCents;
                   sessions: { session: Session; notCounted: 'cancelled' | 'service' | null }[] }
type CheckResult = { days: DayResult[] /* capped plans only */; plansNotChecked: string[];
                     sessionsNotChecked: number /* sessions on those plans */ }
```

Alternative: `Date` objects. Rejected: time-zone behaviour differs by machine, and the check must not.

**D3. Group and sum.** Group sessions by client, date and plan; counted minutes are the summed lengths of sessions that count. No interval merging: overlap counts per session (`docs/adr/0004`). Cents are `floor((minutes × rate + 30) / 60)`, integer maths, computed once per figure shown, totals from total minutes.

**D4. Rules are a typed constant.** `daily-cap/rules.ts` holds `PLAN_RULES: Record<string, CapRule>` for the six known plans and `RATE_CENTS_PER_HOUR`. There is no default rule: a plan missing from the table is reported, not guessed. The rule text on the page is generated from it. Alternative: a settings screen. Rejected: a scheduler should not be able to change what Billing is paid by.

**D5. CSV parsing is hand-written.** Ten plain columns. A small tested parser for quoted fields, CRLF and a byte-order mark costs less than auditing a dependency. Fields containing line breaks are not supported; such rows fail validation and are listed.

**D6. State is the file in memory.** One `useState` for the parsed file, results derived with `useMemo`. No router, store or persistence.

**D7. Tests.**

| Layer | Tool | Proves |
|---|---|---|
| Unit, test-first, in each module's `tests/` | Vitest (node) | every scenario in `daily-cap-check`, including the golden file; every parsing and row scenario in `session-import` |
| End-to-end | Playwright + axe on `vite preview` | every scenario in `over-cap-report`; first-visit label and prompt; choosing a good, a partly bad, an unreadable, an empty and a missing-column file; no network request when a file is chosen |

**D8. One gate.** `pnpm verify` (lint, type-check, unit tests) is what the stop hook, CI and a human all run.

## Risks / Trade-offs

- [A plan gains or loses a daily cap, or a new plan appears] → plans without a cap rule are named on the page as not checked; change via D4 and the `cap-rule` skill.
- [The scheduler does not know which session to cut] → the page cannot say: with overlap counted per session any counted session can give up the time (`docs/adr/0004`). It states the time to remove and which sessions count.
- [Nobody runs the export] → the announcement names one moment and one owner; the one-pager measures it.
- [A real export differs from the sample] → unreadable rows are listed, an unreadable file is an error, every status that is not a cancellation counts, including "Scheduled", and is visible in the day detail.
- [Agent-written arithmetic is wrong] → `scripts/explore_sessions.py` computes the totals in Python with no shared code, and the golden test must match it.

Rollback: redeploy the previous build from the hosting dashboard.
