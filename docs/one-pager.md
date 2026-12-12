# Daily cap checker

## What it is and for whom

Three of the six plans have a daily cap of 8 hours per client, counting Direct therapy and Supervision. Nothing adds up a client's day when sessions are scheduled, so the plan refuses the extra time weeks later. In four weeks of November, 26 client-days went over the cap by 34 h 45 min, and the plans will refuse $2,432.50.

The checker, https://daily-therapy-cap-checker.vercel.app, is a web page for schedulers, the only people who can change a session before delivery. A scheduler chooses a schedule export of upcoming sessions and sees every client-day over the cap, the time to take off and the amount at stake. Billers can check delivered sessions too.

## What we left out, and why

- A block inside the scheduling tool. We have no access; a check beside it works on Monday.
- Which session to cut. Each counted session counts in full, so any can give up the time.
- Filters, a download, time left on days under the cap. The table copies into a spreadsheet.
- Rounding to billing increments. Every session in the data is on a quarter hour.
- Rates per plan or service, weekly caps, claim status. One hourly rate, $70; the problem was the daily cap.
- Accounts, saved history, a server. The page needs no set-up and stores nothing.

## What the data showed that nobody asked for

- The request never said how to count ([details](data-findings.md)). Our first reading flagged 108 client-days, 102 of them false alarms, and missed 20 of the 26 real ones. One email to Billing settled it.
- Supervision is the cause. On 20 of the 26 client-days, Direct therapy alone is within the cap. Moving the Supervision to a shorter day fixes it without cutting therapy.
- One client is almost half. C-007 is over the cap on 8 of the 26 client-days, every Tuesday and Thursday: 8 hours of Direct therapy with 2 hours of Supervision inside. That is $1,120 of the $2,432.50 (46%). One change to that recurring schedule fixes all eight days.

## What next

Per [decision 0001](adr/0001-checker-beside-the-scheduling-tool.md): once schedulers have used it weekly for a month and time over the cap has halved, the check moves into the scheduling tool as a warning when a session is scheduled.

## How we will know in a month

Run the checker on four weeks of December's delivered sessions and compare time and amount over the cap with the [November baseline](data-findings.md): 34 h 45 min and $2,432.50. It worked if time over the cap has halved and C-007 has no Tuesday or Thursday over the cap.
