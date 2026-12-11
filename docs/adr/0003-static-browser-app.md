---
status: accepted
date: 2026-12-10
---

# 0003. A static browser app with no server

## Context and problem

The tool must open from a link with no set-up, be finished in about 8 hours, and handle schedule data about clients. Load is trivial: a schedule export of about 1,500 rows, a handful of users, one calculation per file.

## Criteria (weight, sum = 100)

| Criterion | Weight |
|---|---|
| Data exposure: where session data travels and rests | 30 |
| Time to a working link | 25 |
| Counting logic testable in isolation | 25 |
| Running cost and upkeep | 10 |
| Reusable when the check moves into the product | 10 |

## Options

1. Spreadsheet (no code).
2. Static site: Vite + React + TypeScript, all work in the browser.
3. Next.js with server routes and a database.
4. Python notebook app (Streamlit).

## Matrix (score 1–5 × weight)

| Criterion | Weight | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Data exposure | 30 | 2 | 5 | 2 | 2 |
| Time to link | 25 | 5 | 4 | 3 | 4 |
| Testable logic | 25 | 1 | 5 | 5 | 4 |
| Cost and upkeep | 10 | 5 | 5 | 3 | 3 |
| Reusable | 10 | 1 | 4 | 5 | 2 |
| **Total** | 100 | 270 | **465** | 340 | 310 |

## Decision

Option 2, deployed to Vercel, with a preview link per pull request. Nothing in the requirement needs a server: no accounts, no shared state, no history. With no server there is no upload endpoint, no stored file and nothing to breach.

## Consequences

- Gain: free static hosting, no secrets, no back end to operate.
- Lose: no shared history and no usage numbers. Success is measured by rerunning the tool on a later schedule export.
- Revisit when: two people need to see the same result, or the check must run on a schedule without a person. Either one needs a server.
