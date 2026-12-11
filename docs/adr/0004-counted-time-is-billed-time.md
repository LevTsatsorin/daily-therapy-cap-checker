---
status: accepted
date: 2026-12-10
---

# Counted time is billed time: direct therapy plus supervision, each in full

Supersedes ADR-0002. The Billing Lead answered our questions by email on 2026-12-10, and three answers overturn the assumed rule. Counted time is the summed length of a client-day's Direct therapy and Supervision sessions, each in full, so an hour a Supervisor spends inside a Therapist's session counts twice ("both are billed, so both count"). Group session and Parent training never count. Only Bluebonnet Health Plan, Pecan Valley Care and Gulf Coast Kids Plan have a daily cap, 8 hours each; the other three plans have none. Amounts use an hourly rate of $70.

Also confirmed: upcoming sessions export in the same columns with status "Scheduled", and any session that is not cancelled counts.

## Considered Options

- **Keep ADR-0002's clock-time rule.** On the provided data it flags 108 client-days, of which 102 are false alarms, and misses 20 of the 26 that are really over the cap (`docs/data-findings.md` §1).
- **Apply the cap to a plan we have no rule for.** Rejected: Billing named the capped plans. A plan with no rule is not checked and is named on the page, so a new plan is seen rather than guessed at.

## Consequences

- With overlap counted per session there is no single clock time at which the cap is reached, so the page does not point at one session to cut. It shows the time over the cap and the sessions that count, and the scheduler chooses.
- On most over-the-cap client-days the cause is Supervision added to a day that already has close to 8 hours of Direct therapy. Moving the supervision to a shorter day removes the time over the cap without cutting therapy.
- Time is whole minutes and money is whole cents. Billing units and rounding stay out: every time in the data is on a 15-minute grid.
