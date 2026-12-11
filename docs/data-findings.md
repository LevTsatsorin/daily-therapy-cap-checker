# What the data says

Source: `data/sessions.csv` (1,501 sessions, 2–27 Nov 2026, 40 clients, 6 plans, 663 client-days).
The counts below come from `python3 scripts/explore_sessions.py`, which shares no code with the app. The app's golden test must reproduce the confirmed row.

## 1. The answer depended on a rule nobody had stated

| How the request could be read | Client-days over the cap | Hours over the cap | Amount at $70/h |
|---|---|---|---|
| Add up every session, all six plans | 195 | 223.00 | $15,610.00 |
| Clock time with the client, all six plans (our first assumption) | 108 | 94.75 | $6,632.50 |
| **Confirmed by Billing: direct therapy plus supervision, each in full, three plans** | **26** | **34.75** | **$2,432.50** |
| Direct therapy only, three plans | 6 | 7.25 | $507.50 |

Our first assumption and the confirmed rule agree on 6 client-days. The assumption would have raised 102 false alarms and missed 20 of the 26 real ones. Asking took one email.

## 2. The confirmed result

- 26 of the 342 client-days on capped plans (8%), 10 of 21 clients, $2,432.50 in four weeks.
- Bluebonnet Health Plan 14, Gulf Coast Kids Plan 6, Pecan Valley Care 6.
- Steady, not a spike: 7, 6, 7 and 6 client-days in the four weeks.
- The other three plans have 66 client-days above 8 hours by the same counting. They have no daily cap, so nothing is lost there.

## 3. Supervision is the cause

All 307 delivered supervision sessions sit inside a direct-therapy session for the same client, and both are billed. An hour of supervision adds an hour to the client-day without adding an hour to the clock.

- On 20 of the 26 client-days, direct therapy alone is within the cap. Supervision puts the day over.
- On the other 6, direct therapy alone is already over.
- 136 client-days on capped plans have supervision, and 116 of them stay within the cap. The problem is supervision booked on a day that is already full, not supervision itself.

## 4. The fix is a scheduling move

Time over the cap is between 30 minutes and 2 hours. On 20 client-days, moving the supervision to a day with shorter direct therapy removes the time over the cap without cutting any therapy. Only a scheduler can do that, and only before the day happens.

One client is close to half of it. C-007 is over the cap on 8 of the 26 client-days: every Tuesday and Thursday of the four weeks, each time 8 hours of direct therapy with 2 hours of supervision inside, 2 hours over the cap, $140. That is $1,120 of the $2,432.50 (46%). No other client has more than 2 client-days over the cap. This is a recurring schedule, not eight accidents: changing the recurring sessions in the scheduling tool once removes it, where fixing days one at a time would not.

## 5. Things that would make the check wrong

- Counting the 45 cancelled sessions flags 8 extra client-days.
- 33 client-days on capped plans sit at exactly 8 hours, and 31 more within 30 minutes under. "8 hours or more" instead of "more than 8 hours" would raise 33 false alarms.
- Counting group sessions and parent training as well would raise the count from 26 to 80.

## 6. What Billing told us about the file

- Upcoming sessions export in the same columns with status "Scheduled".
- Every group session row has one client: a simplification of the sample. Each row is that client's own time.

## 7. What is clean

No duplicate ids, no malformed rows, no provider double-booked, every time on a 15-minute grid, weekdays only, one plan per client.
