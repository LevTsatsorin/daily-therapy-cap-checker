## Purpose

Decide, for each client on each day, how much time counts toward the plan's daily cap, whether the client-day is over the cap, and what that costs. Same input, same answer, every time; every answer can be explained from the sessions shown.

## ADDED Requirements

### Requirement: Per-plan cap rule

Each known plan SHALL have one cap rule: a daily cap in minutes, or no daily cap, and the services that count. Bluebonnet Health Plan, Pecan Valley Care and Gulf Coast Kids Plan SHALL have a daily cap of 480 minutes with Direct therapy and Supervision counting. Texas Standard Medicaid, Hill Country Commercial and Prairie Employer Health SHALL have no daily cap. A plan's name SHALL be matched to its cap rule ignoring letter case and spaces at either end, and results SHALL show the plan under the name written in the cap rule. A plan with no cap rule SHALL NOT be checked and SHALL be reported by name as not checked, with the number of sessions that were not checked.

#### Scenario: Plan with no daily cap

- **WHEN** a client of Texas Standard Medicaid has 10 hours of Direct therapy on one date
- **THEN** that client-day is not over the cap

#### Scenario: Plan name typed differently

- **WHEN** a client of "bluebonnet health plan" has 10 hours of Direct therapy on one date
- **THEN** that client-day is over the cap by 120 minutes and is shown under Bluebonnet Health Plan

#### Scenario: Plan without a cap rule

- **WHEN** a session names a plan that has no cap rule
- **THEN** its client-days are not checked and the plan is reported as not checked, with the number of its sessions

### Requirement: Counted time for a client-day

A client-day is one client on one date under one plan. Its counted time SHALL be the sum of the full lengths of its sessions that are not cancelled and whose service counts under the plan's cap rule. Overlap SHALL count once per session. A session is cancelled when its status starts with "cancel", ignoring case; every other status counts.

#### Scenario: Supervision inside direct therapy

- **WHEN** a client of Bluebonnet Health Plan has Direct therapy 08:00–16:00 and Supervision 10:00–12:00 on one date
- **THEN** counted time is 600 minutes

#### Scenario: Services that do not count

- **WHEN** a client has Direct therapy 08:00–16:00, Group session 16:00–17:30 and Parent training 17:30–18:30
- **THEN** counted time is 480 minutes

#### Scenario: Cancelled session

- **WHEN** a client has Direct therapy 08:00–16:00 Completed and Supervision 10:00–11:00 with status "canceled"
- **THEN** counted time is 480 minutes

#### Scenario: Upcoming session

- **WHEN** a client has Direct therapy 08:00–16:00 and Supervision 10:00–11:00, both with status "Scheduled"
- **THEN** counted time is 540 minutes

#### Scenario: Two plans on one date

- **WHEN** a client has sessions under two plans on the same date
- **THEN** each plan's sessions form a separate client-day

### Requirement: Over-the-cap decision

A client-day SHALL be over the cap only when its counted time is greater than its daily cap. Exactly at the cap is not over. For every client-day over the cap the system SHALL report the time over the cap in minutes.

#### Scenario: Exactly at the cap

- **WHEN** counted time is 480 minutes and the daily cap is 480
- **THEN** the client-day is not over the cap

#### Scenario: Over by a supervision session

- **WHEN** a client of Bluebonnet Health Plan has Direct therapy 08:00–16:00 and Supervision 10:00–11:00
- **THEN** the client-day is over the cap by 60 minutes

### Requirement: Amount over the cap

The system SHALL value time over the cap at an hourly rate of $70, in whole cents, rounded to the nearest cent. A total amount SHALL be computed from total minutes, not by adding rounded amounts.

#### Scenario: One client-day

- **WHEN** a client-day is over the cap by 75 minutes
- **THEN** its amount over the cap is $87.50

#### Scenario: Rounding and totals

- **WHEN** two client-days are each over the cap by 10 minutes
- **THEN** each amount is $11.67 and the total, from 20 minutes, is $23.33

### Requirement: Correct on the provided data

The provided sessions SHALL produce 26 client-days over the cap, 2,085 minutes over the cap and $2,432.50: Bluebonnet Health Plan 14, Gulf Coast Kids Plan 6, Pecan Valley Care 6.

#### Scenario: Golden file

- **WHEN** the provided sessions are checked
- **THEN** the totals and per-plan counts above are produced exactly
