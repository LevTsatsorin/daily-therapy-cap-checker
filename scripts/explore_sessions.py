#!/usr/bin/env python3
"""Independent oracle for the daily-cap numbers. Stdlib only.

Deliberately shares no code with the TypeScript app: the app's golden test
must reproduce the GOLDEN line. Run: python3 scripts/explore_sessions.py
"""
import collections
import csv
import datetime
import pathlib

# Cap rules as confirmed by the Billing Lead (docs/adr/0004).
# Keep in step with src/daily-cap/rules.ts.
COUNTED = {"Direct therapy", "Supervision"}
PLAN_RULES = {  # plan -> (daily cap in minutes or None, services that count)
    "Bluebonnet Health Plan": (480, COUNTED),
    "Pecan Valley Care": (480, COUNTED),
    "Gulf Coast Kids Plan": (480, COUNTED),
    "Texas Standard Medicaid": (None, COUNTED),
    "Hill Country Commercial": (None, COUNTED),
    "Prairie Employer Health": (None, COUNTED),
}
CANONICAL_PLAN = {name.lower(): name for name in PLAN_RULES}  # plan matched ignoring case and outer spaces
RATE_CENTS_PER_HOUR = 7000
ALL = COUNTED | {"Group session", "Parent training"}
ROWS = list(csv.DictReader((pathlib.Path(__file__).parent.parent / "data/sessions.csv").open()))


def minutes(hhmm):
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def clock_time(sessions):
    """Minutes covered by at least one session (overlap once)."""
    total, cur_start, cur_end = 0, None, None
    for start, end in sorted((r["s"], r["e"]) for r in sessions):
        if cur_end is None or start > cur_end:
            if cur_end is not None:
                total += cur_end - cur_start
            cur_start, cur_end = start, end
        else:
            cur_end = max(cur_end, end)
    return total + (cur_end - cur_start if cur_end is not None else 0)


def summed(sessions):
    """Every session in full (an overlapped hour counts once per session)."""
    return sum(r["e"] - r["s"] for r in sessions)


def live(sessions, services, with_cancelled=False):
    return [r for r in sessions
            if r["service"] in services and (with_cancelled or not r["status"].lower().startswith("cancel"))]


for r in ROWS:
    r["s"], r["e"] = minutes(r["start_time"]), minutes(r["end_time"])
    r["plan"] = CANONICAL_PLAN.get(r["plan"].strip().lower(), r["plan"].strip())
days = collections.defaultdict(list)  # client-day = client + date + plan
for r in ROWS:
    days[(r["client_id"], r["date"], r["plan"])].append(r)


def over(count, capped_only=True, services=COUNTED, with_cancelled=False):
    """client-day -> minutes over the cap."""
    result = {}
    for key, sessions in days.items():
        cap, plan_services = PLAN_RULES[key[2]]
        if not capped_only:
            cap = 480
        elif services is COUNTED:
            services = plan_services
        if cap is None:
            continue
        counted = count(live(sessions, services, with_cancelled))
        if counted > cap:
            result[key] = counted - cap
    return result


def line(name, result):
    total = sum(result.values())
    plans = dict(sorted(collections.Counter(k[2] for k in result).items()))
    print(f"{name}: days={len(result)} minutes_over={total} hours={total / 60:.2f} "
          f"amount=${total * RATE_CENTS_PER_HOUR / 60 / 100:,.2f} clients={len({k[0] for k in result})} by plan={plans}")


confirmed = over(summed)
capped_days = [k for k in days if PLAN_RULES[k[2]][0] is not None]
print(f"rows={len(ROWS)} client-days={len(days)} on capped plans={len(capped_days)} "
      f"clients={len({k[0] for k in days})} on capped plans={len({k[0] for k in capped_days})}")
line("GOLDEN (confirmed rule)", confirmed)
print("--- what other readings of the request would have said")
line("first assumption: clock time, all services, all six plans", over(clock_time, capped_only=False, services=ALL))
line("every session summed, all services, all six plans", over(summed, capped_only=False, services=ALL))
line("confirmed counting, but all six plans", over(summed, capped_only=False))
line("direct therapy only, capped plans", over(summed, services={"Direct therapy"}))
line("confirmed rule with cancelled sessions counted (wrong)", over(summed, with_cancelled=True))
assumed = over(clock_time, capped_only=False, services=ALL)
print(f"first assumption vs confirmed: same days={len(set(assumed) & set(confirmed))} "
      f"false alarms={len(set(assumed) - set(confirmed))} missed={len(set(confirmed) - set(assumed))}")
print("--- shape of the confirmed result")
direct_alone = over(summed, services={"Direct therapy"})
print(f"over only because supervision was added: {len(set(confirmed) - set(direct_alone))} | direct therapy alone over: {len(direct_alone)}")
with_supervision = [k for k in capped_days if live(days[k], {"Supervision"})]
print(f"capped client-days with supervision: {len(with_supervision)}")
print("minutes over, distribution:", sorted(collections.Counter(confirmed.values()).items()))
by_client = collections.Counter()
for key, value in confirmed.items():
    by_client[key[0]] += value
top, top_minutes = by_client.most_common(1)[0]
top_dates = sorted(k[1] for k in confirmed if k[0] == top)
print(f"largest client: {top} days={len(top_dates)} minutes_over={top_minutes} "
      f"amount=${top_minutes * RATE_CENTS_PER_HOUR / 60 / 100:,.2f} share={top_minutes / sum(confirmed.values()):.0%} "
      f"weekdays={sorted({datetime.date.fromisoformat(d).strftime('%a') for d in top_dates})} "
      f"| most days for any other client: {max(sum(k[0] == c for k in confirmed) for c in by_client if c != top)}")
counted_all = {k: summed(live(days[k], COUNTED)) for k in capped_days}
print("exactly at cap:", sum(v == 480 for v in counted_all.values()),
      "| within 30 min under:", sum(450 <= v < 480 for v in counted_all.values()))
supervision = live(ROWS, {"Supervision"})
inside = sum(any(o["s"] <= r["s"] and o["e"] >= r["e"]
                 for o in live(days[(r["client_id"], r["date"], r["plan"])], {"Direct therapy"})) for r in supervision)
print(f"supervision sessions fully inside a direct-therapy session: {inside}/{len(supervision)}")
print("cancelled sessions:", len(ROWS) - len(live(ROWS, ALL)))
