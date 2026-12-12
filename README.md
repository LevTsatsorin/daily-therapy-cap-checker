# Daily cap checker

A static page. A scheduler chooses a schedule export from the scheduling tool and sees every client-day over the plan's daily cap, with the time over the cap and the amount the plan will refuse. It opens on four weeks of sample data.

- Tool: https://daily-therapy-cap-checker.vercel.app
- One-pager: [docs/one-pager.md](docs/one-pager.md)
- Announcement to Billing and the schedulers: [docs/announcement.md](docs/announcement.md)
- What the data says: [docs/data-findings.md](docs/data-findings.md)
- Repository: https://github.com/LevTsatsorin/daily-therapy-cap-checker

## Run it

Node 24 (as in CI) and pnpm 10.33.2 (the `packageManager` field; `corepack enable` picks it up).

```sh
pnpm install
pnpm dev                                # local page on the sample data
pnpm verify                             # lint, type-check, unit tests: the gate for every change
pnpm exec playwright install chromium   # once, before the first e2e run
pnpm e2e                                # builds, serves the build, runs the end-to-end and accessibility test
pnpm build                              # static site in dist/
python3 scripts/explore_sessions.py     # the same totals, computed independently of the app
```

CI runs `pnpm verify` and `pnpm e2e` on every pull request. Vercel deploys the static build.

## Repository map

```
src/
  sessions/    reads a schedule export: columns, sessions, left-out rows with reasons
  daily-cap/   cap rules per plan and the hourly rate (rules.ts), counted time and time over the cap per client-day
  report/      the screen: React components, styles in vanilla-extract; the CSV download of the list
  main.tsx     mounts the screen and gives it data/sessions.csv as the sample data
```

Imports go one way, `report` → `daily-cap` → `sessions`, each through its `index.ts`. Lint enforces it. Unit tests sit in each module's `tests/`.

| Path | What is there |
|---|---|
| [`GLOSSARY.md`](GLOSSARY.md) | The terms used on the screen, in the source and in these documents, and the words to avoid |
| [`openspec/changes/add-daily-cap-check/`](openspec/changes/add-daily-cap-check/) | Proposal (scope and cuts), design, behaviour specs, task list |
| [`docs/adr/`](docs/adr/) | Decisions, one file each; a superseded one stays and names its successor |
| [`docs/`](docs/) | One-pager, announcement, data findings |
| [`scripts/`](scripts/) | `explore_sessions.py` (the expected numbers), `time_log.py` (time per task group) |
| [`e2e/`](e2e/) | End-to-end test of the screen |
| [`data/sessions.csv`](data/sessions.csv) | The sample data |

A change to a plan's daily cap, its counted services or the hourly rate is an edit to `src/daily-cap/rules.ts` plus a test.

## Time

About 6 hours of my own time:

- 10 December, 1 h: reading the task, exploring the data, the specs and decisions, project set-up, the counting logic.
- 11 December, 2 h: the screen, the file choice, code style and the source layout.
- 12 December, 3 h: changes to the screen after reviews, sorting, the CSV download, these documents.

The commit history gives a higher figure, because it counts the whole gap between two commits, including time away from the keyboard and work on another project. `python3 scripts/time_log.py` takes the time each commit was authored and groups it by task group in `tasks.md`; "other" is work committed without a task id:

```
    1  0 h 24 min
    2  0 h 18 min
    3  0 h 58 min
    4  0 h 22 min
    5  0 h 43 min
other  4 h 44 min
total  7 h 29 min  (work before the first commit is not included)
```
