---
status: accepted
date: 2026-12-10
---

# A checker beside the scheduling tool, not a block inside it

Billing asked for "a daily cap per payer", which reads as a block on booking. We built a separate page that checks a schedule export and shows the scheduler which client-days are over the cap, because we have no access to the scheduling tool and the scheduler is the only person who can act before a session is delivered. It warns and does not prevent.

## Considered Options

- **Block inside the scheduling tool.** The right end state; needs system access we do not have.
- **Check claims before Billing submits them.** Finds the loss after the session is delivered, when the money is already spent.
- **Shared spreadsheet.** Its formulas cannot be tested, and it cannot show which rows it failed to read.

## Consequences

- It works only if someone runs a schedule export of upcoming sessions. If the scheduling tool cannot export those, the same page serves the biller for delivered days and prevention waits for the booking-time block.
- When schedulers have used it weekly for a month and time over the cap has fallen by half, the counting module moves into the scheduling tool as a booking-time warning.
