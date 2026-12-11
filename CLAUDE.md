# Daily therapy cap checker

Static page: schedule export in, client-days over the plan's daily cap out. The brief is kept locally at `docs/brief.md` and is not published.

## Map

`C` = `openspec/changes/add-daily-cap-check`

- Terms: `GLOSSARY.md`. Only these; never words under `_Avoid_`; new term → add in same change.
- Scope: `C/proposal.md`. Behaviour: `C/specs/`. Modules, types: `C/design.md`. Next task: `C/tasks.md`.
- Decisions: `docs/adr/NNNN-slug.md`, frontmatter `status` + `date`, format per `domain-modeling` skill; tech choice → MADR form from `architecture-plan`. Accepted ADR is superseded, never edited.
- Code rules per module: `.claude/rules/` (loaded by path).
- Expected numbers: `docs/data-findings.md`, produced by `scripts/explore_sessions.py`.

## Workflow

- Behaviour change starts in `openspec/`, not in code.
- Done = `pnpm verify` exits 0 + task's check in `C/tasks.md` passes, output shown.
- Branch + PR per task group.
- Commit per closed task, subject starts with task id (`2.3 cap rules`), task ticked in same commit. Time log = `scripts/time_log.py`.
- Merge needs `strict-reviewer` APPROVED.