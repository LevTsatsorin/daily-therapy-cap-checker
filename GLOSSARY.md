# Daily cap checking

Checking a therapy practice's schedule against each insurance plan's daily cap, so that time a plan will not pay for is found before the session is delivered.

## Language

### People

**Scheduler**:
The person who books sessions and can still change them before they are delivered.
_Avoid_: Coordinator, admin, user

**Biller**:
The person who sends claims to plans after sessions are delivered.
_Avoid_: Billing user, claims specialist

**Client**:
The child who receives therapy.
_Avoid_: Child, patient, kid, member

**Provider**:
The person who delivers a session: a Therapist, or a Supervisor who joins a therapist's session or runs one alone.
_Avoid_: Clinician, staff, RBT, BCBA

### Schedule

**Plan**:
The insurance plan that pays for a client's therapy.
_Avoid_: Payer, insurer, insurance, carrier

**Session**:
One block of one service, for one client, with one provider, on one date, with a start and an end time.
_Avoid_: Appointment, visit, booking, slot

**Service**:
The kind of therapy a session delivers: Direct therapy, Supervision, Group session or Parent training.
_Avoid_: Service type, code, CPT code

**Upcoming session**:
A session that has not been delivered yet. Its status is Scheduled, and it counts like a delivered one.
_Avoid_: Future booking, planned session

**Cancelled session**:
A session that will not be or was not delivered. It is never paid and never counts.
_Avoid_: No-show, void, deleted session

**Schedule export**:
The file of sessions taken out of the scheduling tool, past or upcoming.
_Avoid_: Upload, dump, data file

**Sample data**:
The four weeks of past sessions that came with the brief, shown when the page first opens.
_Avoid_: Demo data, test data, fixture

**Left-out row**:
A row of a schedule export that could not be read as a session and is excluded from the check, with a stated reason.
_Avoid_: Invalid row, error row, skipped row, bad data

### Cap

**Daily cap**:
The most therapy time a plan pays for one client on one date. Some plans have none.
_Avoid_: Limit, daily limit, maximum, quota, threshold

**Cap rule**:
What a plan's daily cap is and which services count toward it.
_Avoid_: Policy, payer rule

**Capped plan**:
A plan that has a daily cap.
_Avoid_: Limited plan, restricted plan

**Plan not checked**:
A plan in a schedule export that has no cap rule, so its sessions are left out of the check and the plan is named.
_Avoid_: Unknown payer, unsupported plan

**Client-day**:
One client on one date under one plan; the thing a daily cap applies to.
_Avoid_: Daily total, patient-day

**Counted time**:
The summed length of a client-day's sessions that count under the cap rule. Each session counts in full, because each is billed. For one session: the length it adds to that sum.
_Avoid_: Billable hours, units, total hours

**Overlap**:
Clock time of a client-day covered by more than one session, as when a Supervisor joins a Therapist's session. It counts once per session.
_Avoid_: Concurrent billing, double booking

**Over the cap**:
A client-day whose counted time is greater than its daily cap. Exactly at the cap is not over.
_Avoid_: Over-limit, violation, breach, overage, exceeded

**Time over the cap**:
The counted time of a client-day beyond its daily cap.
_Avoid_: Excess, overage, unpaid hours, lost hours

**Hourly rate**:
What one hour of therapy is worth when a plan refuses to pay for it. One figure for all plans and services.
_Avoid_: Price, fee, cost per unit

**Amount over the cap**:
Time over the cap valued at the hourly rate; the money the plan will refuse.
_Avoid_: Loss, leakage, write-off, unpaid amount
