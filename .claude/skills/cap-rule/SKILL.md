---
name: cap-rule
description: Change or add a plan's cap rule (daily cap or none, which services count) or the hourly rate. Use when Billing changes how hours are counted, when a plan gains or loses a daily cap, when a new plan appears, or when the user says "change the rule", "plan X has no cap", "new rate".
---

# Change a cap rule

A rule change alters what a scheduler cuts and what Billing is paid. It is an edit to one file with evidence, never a change to the calculation.

1. **Source.** Quote who decided and when (email line, date). No source, no change: ask.
2. **Test first.** In `src/daily-cap/tests/rules.test.ts`, add the smallest client-day that tells old and new rule apart. See it fail.
3. **Edit** only `src/daily-cap/rules.ts`: one entry in `PLAN_RULES`, or `RATE_CENTS_PER_HOUR`. If the change cannot be expressed as `{ capMinutes, countedServices }` or a rate, stop: that is a spec change, use `/opsx:propose`.
4. **Oracle.** Make the same change in `PLAN_RULES` or `RATE_CENTS_PER_HOUR` in `scripts/explore_sessions.py`, run it, and update the golden test to its GOLDEN line. The two must agree; if they do not, the bug is in one of them, so find it before going on.
5. **Record.** Update the cap-rule and golden requirements in `specs/daily-cap-check`, the confirmed row in `docs/data-findings.md` §1 and the figures in `proposal.md` (Why). Add an ADR that supersedes `docs/adr/0004`; do not edit 0004.
6. **Gate.** `pnpm verify` and `pnpm e2e` exit 0. Report old and new client-days, time and amount over the cap.
