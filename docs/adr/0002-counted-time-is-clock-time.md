---
status: superseded by ADR-0004
date: 2026-12-10
---

# Counted time is clock time with the client, all four services, overlap once

The brief says "at most 8 hours of therapy per child per day" and names no counting rule; on the provided data the plausible rules give 15, 62, 108 or 195 client-days over the cap (`docs/data-findings.md` §1). Until Billing answers, a client-day's counted time is the clock time covered by any session that is not cancelled, for all four services, with overlap counted once, and over the cap means strictly more than 8 hours. The cap rule is data per plan, so an answer about which services count or which plans have a cap is a config edit and a test.

## Considered Options

- **Add up every session's duration.** Counts a supervised hour twice. Every supervision session in the data sits inside a direct-therapy session, and Texas Medicaid does not pay two providers for the same hour ([1 TAC §354.5023](https://www.law.cornell.edu/regulations/texas/1-Tex-Admin-Code-SS-354-5023)).
- **Leave out Parent training.** Matches Texas Medicaid, whose combined 8-hour cap covers direct, group and supervision only ([Superior HealthPlan notice](https://www.superiorhealthplan.com/newsroom/updated-effective-02012022-new-medicaid-benefit-aba-services-pa-required.html)). Rejected as the default because the two mistakes are not equal: a wrongly counted session is a visible flag the scheduler can judge, a wrongly ignored one keeps losing money unseen.
- **Direct therapy only.** Same objection, larger.

## Consequences

- If Billing says a supervised hour counts twice, the cap rule cannot express it: "cap-reached time" has no clear meaning then. That is a spec change, not a config edit.
- Time is whole minutes. Billing units and rounding are ignored because every time in the data is on a 15-minute grid; a schedule export with other times reopens this.
