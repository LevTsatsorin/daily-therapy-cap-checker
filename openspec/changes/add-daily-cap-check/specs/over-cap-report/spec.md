## Purpose

Let a scheduler see, without training, which clients are over their plan's daily cap and by how much, and let a biller read the same list for days already delivered.

## ADDED Requirements

### Requirement: Over-the-cap list

The system SHALL list every client-day over the cap in one table, earliest date first by default, with date, client, plan, counted time, time over the cap and amount over the cap. Above it, the system SHALL show the number of client-days over the cap, the total time over the cap and the total amount, and SHALL say that the amount is what the plans will refuse, at the hourly rate used. Next to the heading of the results the system SHALL say in one sentence what a daily cap is. Durations SHALL be shown as hours and minutes, amounts as dollars and cents. The scheduler SHALL be able to narrow the list to one plan.

#### Scenario: Sample data

- **WHEN** the sample data is shown
- **THEN** the summary shows the day count, time and amount required by `daily-cap-check` for the provided data, with a one-sentence definition of the daily cap at the heading and a note that the amount is what the plans will refuse, at $70 an hour

#### Scenario: One plan

- **WHEN** a scheduler narrows to one plan
- **THEN** the table and the summary cover that plan only

#### Scenario: Nothing over the cap

- **WHEN** sessions were read and no client-day is over the cap
- **THEN** the page says so in words and states how many client-days on plans with a daily cap were checked

#### Scenario: Nothing to check

- **WHEN** sessions were read and none of them is on a plan with a daily cap
- **THEN** the page says that nothing was checked against a daily cap, and does not say that no client-day is over the cap

### Requirement: Sorting the list

On screens wide enough to show the list as a table, the scheduler SHALL be able to sort it by any column (date, client, plan, counted time, time over the cap, amount over the cap) by activating the column heading, which SHALL be a button; activating the same heading again SHALL reverse the direction. The sorted column and direction SHALL be exposed to assistive technology. The default order is date, earliest first; rows equal in the sorted column SHALL keep date order, then client. Open day details SHALL stay open when the order changes. Where the list is shown as cards (narrower than 641 pixels) it stays in the default order and offers no sorting.

#### Scenario: Sort by amount

- **WHEN** a scheduler activates the "Amount over the cap" heading, then activates it again
- **THEN** the list is ordered by amount, smallest first, then largest first, and the heading says which

#### Scenario: Open day survives sorting

- **WHEN** a day detail is open and the scheduler sorts by another column
- **THEN** that day detail is still open

### Requirement: Download the list

Whenever the list holds at least one client-day, the page SHALL offer to download it as a CSV file made in the browser, with nothing sent anywhere. The file SHALL hold the client-days as listed (after the plan filter, in the order shown), one per row under a header row, with these columns: date as YYYY-MM-DD, client, plan, counted time in minutes, time over the cap in minutes, and amount over the cap in dollars as a plain number with two decimals. The file SHALL open in a spreadsheet with each value in its own column: values are quoted where needed, and a client or plan value that a spreadsheet would run as a formula SHALL be written so that it stays text. The file name SHALL say what it is and which dates it covers. With no client-day listed there is nothing to download and the offer is not shown.

#### Scenario: Download the sample

- **WHEN** a biller downloads the list on first open
- **THEN** the file has a header row and 26 rows, the first being 2026-11-02, C-014, Pecan Valley Care, 510, 30, 35.00

#### Scenario: Download follows the filter and the order

- **WHEN** the list is narrowed to one plan and sorted by amount, largest first, and then downloaded
- **THEN** the file holds only that plan's client-days, largest amount first

#### Scenario: Value that looks like a formula

- **WHEN** a client in the schedule export is named "=1+1"
- **THEN** the downloaded file holds it as text, not as a formula

### Requirement: Day detail

For a listed client-day the system SHALL show its sessions in time order with service, provider, start, end and status, and SHALL state how much time must come off that client-day to bring it to its daily cap, naming the services that count and saying that their sessions can be shortened or moved. Every session SHALL show the time it adds to the counted time; a session that does not count SHALL instead be marked as not counted. The reason (cancelled, or that only the services named by the cap rule count) SHALL appear at once on hover and on keyboard focus, SHALL be available to assistive technology, and SHALL be visible where the sessions are shown as cards (narrower than 641 pixels). Under the sessions the detail SHALL total the counted time and show the daily cap taken away from it, leaving the time over the cap.

#### Scenario: Supervision on a full day

- **WHEN** a scheduler opens a Bluebonnet Health Plan client-day with Direct therapy 08:00–16:00, Supervision 10:00–11:00 and Group session 16:00–17:00
- **THEN** the detail states the daily cap of 8 h, marks the Group session as not counted because only Direct therapy and Supervision count, and says that 1 h must come off the day by shortening or moving Direct therapy or Supervision

### Requirement: The rule is stated on the page

The system SHALL state in plain sentences which plans have a daily cap and what it is, which services count, that a supervisor's time inside a therapist's session counts as well, that cancelled sessions do not count, and the hourly rate used. The statement SHALL be produced from the same cap rules the check uses.

#### Scenario: Reader asks why a day is flagged

- **WHEN** a scheduler reads the rule statement
- **THEN** they can tell why a client-day with 8 hours of Direct therapy and 1 hour of Supervision is over the cap, and why a 10-hour day under a plan with no daily cap is not listed

### Requirement: Plans that were not checked

The system SHALL name, next to the results, every plan in the schedule export that has no cap rule, and say how many sessions were not checked.

#### Scenario: New plan in an export

- **WHEN** a schedule export contains a plan that has no cap rule
- **THEN** a notice names the plan and says how many sessions were not checked

### Requirement: Usable without help

The page SHALL use native controls with visible labels, SHALL be usable on a 375-pixel-wide screen without horizontal scrolling of the page, and SHALL pass an automated WCAG 2.1 AA scan. Wording SHALL avoid engineering and billing-code terms.

#### Scenario: Automated accessibility check

- **WHEN** the page with sample data is scanned at 375 and 1280 pixels wide
- **THEN** no WCAG 2.1 AA violations are reported and the page body does not scroll sideways
