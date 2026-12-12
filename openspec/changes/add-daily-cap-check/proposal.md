## Why

Plans that pay at most 8 hours of therapy per client per day refuse the extra hours weeks after delivery, because nothing adds up a client's day when sessions are booked. In four weeks of data that is 26 client-days, 34.75 hours and $2,432.50 over the cap (`docs/data-findings.md`). The brief (kept locally, not published) asks for the smallest thing a scheduler or biller can use on Monday to stop the loss.

## What Changes

- A web page a scheduler opens from a link: drop in a schedule export, see every client-day over the cap, by how much, and what it costs.
- The four weeks we were given are loaded on first open, so the page is useful before any file is chosen.
- The list of client-days can be narrowed to one plan, sorted by any column and downloaded as a CSV file.
- The cap rules Billing confirmed (`docs/adr/0004`), held per plan and stated on the page, so a change is configuration, not code.

Out of scope, on purpose:

- Blocking a booking inside the scheduling tool. We have no access to it; a check beside it ships Monday.
- Filters by client or date, and time remaining on days under the cap.
- 15-minute billing units and rounding. Every session in the data is on a 15-minute grid, so hours and units agree.
- Telling the scheduler which session to cut. Any session that counts can give up the time.
- Per-plan or per-service rates. One hourly rate, $70.
- Weekly or authorization caps, claim status.
- Accounts, saved history, a server, a database. The file never leaves the browser.
- AI in the product. The check is arithmetic.

## Capabilities

### New Capabilities

- `session-import`: read a schedule export, reject what cannot be trusted, say why in plain words.
- `daily-cap-check`: decide, per client per day, how much time counts, whether the client-day is over the cap, and what it costs.
- `over-cap-report`: show the result to a scheduler and a biller.

### Modified Capabilities

None.

## Impact

New repository. Static site on a public link, source on GitHub. No change to any existing system. Decisions: `docs/adr/`.
