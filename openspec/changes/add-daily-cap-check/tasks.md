Working rules: `CLAUDE.md` → Workflow. Budget: 8 h of own time, 1 h already spent on preparation and 0.75 h held in reserve. If short of time: reduce day detail (3.2) to a plain session list, then CI (1.4) to the local gate.

## 1. Skeleton and gates (budget 1 h)

- [x] 1.1 Commit the prepared repository to `dev`; create the GitHub repository. Task branches start from `dev` and merge back by pull request; `main` receives the release. Check: repository link opens in a private window.
- [x] 1.2 Scaffold Vite + React + TypeScript (strict) with pnpm. Check: `pnpm build` exits 0.
- [x] 1.3 Add ESLint with the import rule from design D1, Vitest, and `pnpm verify`. Check: `pnpm verify` exits 0; an import of `report` from `daily-cap` fails lint.
- [x] 1.4 Add Playwright and the axe scanner on `vite preview` with one smoke test, and one GitHub Actions job that runs `pnpm verify` then `pnpm e2e` on every pull request. Check: the job is green on a pull request.
- [x] 1.5 Connect Vercel. Check: the public link opens the placeholder in a private window.

## 2. Counting logic, test-first (budget 1.5 h)

- [x] 2.1 `sessions/`: types (D2) and CSV parser (D5). Check: unit tests for quoted fields, CRLF, byte-order mark, reordered and extra columns.
- [x] 2.2 `sessions/`: row validation. Check: a unit test per scenario and per rejection reason in `specs/session-import`; `data/sessions.csv` gives 1,501 sessions and 0 left-out rows.
- [x] 2.3 `daily-cap/`: `rules.ts` (D4), the calculation (D3) and amounts in cents. Check: a unit test per scenario in `specs/daily-cap-check`, each seen failing first.
- [x] 2.4 Golden test. Check: totals equal the "Correct on the provided data" requirement and the GOLDEN line of `python3 scripts/explore_sessions.py`; `strict-reviewer` returns APPROVED on the pull request.

## 3. Screen (budget 2 h)

- [x] 3.1 Summary with amounts, table, plan filter and rule statement on sample data, with the `impeccable` skill. Check: human accepts the screen on the preview link before 3.2.
- [x] 3.2 Day detail.
- [x] 3.3 File choice: sample label, left-out-rows warning, plans-not-checked notice, missing-column message, unreadable-file error, nothing-over-the-cap message.
- [x] 3.4 Check for 3.1–3.3: the end-to-end test from D7 passes; `strict-reviewer` returns APPROVED on the pull request.
- [x] 3.5 Sort the table of client-days by a click on a column heading, per `over-cap-report` "Sorting the list". The comparison is a pure function with a unit test. Check: an end-to-end test clicks a heading twice and reads `aria-sort` and the row order.
- [x] 3.6 Download the listed client-days as a CSV file, per `over-cap-report` "Download the list". The file text is built by a pure function with a unit test. Check: an end-to-end test downloads the sample and reads the header, the row count and the first row.

## 4. Review and release (budget 0.75 h)

- [ ] 4.1 Human: someone who has not seen the tool opens the link, finds one client-day over the cap and says how much time must come off and why, unaided. Check: they succeed; otherwise fix and repeat.
- [x] 4.2 Check: the public link shows the golden day count in a private window.

## 5. Hand-in (budget 1 h)

- [x] 5.1 `docs/one-pager.md`: what and for whom; what was cut and why (from `proposal.md`); what next (`docs/adr/0001`); what the data showed that was not asked (link `docs/data-findings.md`); how we know in a month: rerun the tool on the delivered sessions of the four weeks after launch and compare time and amount over the cap, and the share of client-days over the cap, with the November baseline in `docs/data-findings.md`. Check: fits one printed page.
- [x] 5.2 `docs/announcement.md`: what it is, the link, the one thing to do each week, who to ask. Check: under 120 words.
- [x] 5.3 `README.md`: links to tool, one-pager, announcement, data findings; how to run; repository map. Check: every link resolves.
- [ ] 5.4 Run the `humanizer` skill on 5.1–5.3; add the output of `python3 scripts/time_log.py` plus the preparation hour to `README.md`. Human: send the four links.
