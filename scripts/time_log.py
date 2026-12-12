#!/usr/bin/env python3
"""Time per task group, from the time each commit was authored. Stdlib only.

A commit's time is the gap since the previous commit. A commit subject starts
with its task id ("2.3 cap rules"); the digit before the dot is the group.
Run: python3 scripts/time_log.py
"""
import collections
import re
import subprocess

# ponytail: a gap longer than BREAK minutes is a break, and the commit after it
# is credited AFTER_BREAK minutes. Estimate only; switch to real start/stop
# stamps if anyone needs better than +-15 min per group.
BREAK, AFTER_BREAK = 90, 20

log = subprocess.run(["git", "log", "--reverse", "--format=%at\t%s"], capture_output=True, text=True).stdout
groups, previous = collections.Counter(), None
# Oldest first by author time: a rebase can put an older commit after a newer one.
for stamp, subject in sorted(((int(stamp), subject) for stamp, subject in (line.split("\t", 1) for line in log.splitlines())), key=lambda commit: commit[0]):
    gap = (stamp - previous) // 60 if previous is not None else AFTER_BREAK
    task = re.match(r"(\d+)\.\d+\b", subject)
    groups[task.group(1) if task else "other"] += gap if gap <= BREAK else AFTER_BREAK
    previous = stamp

for group, minutes in sorted(groups.items()):
    print(f"{group:>5}  {minutes // 60} h {minutes % 60:02d} min")
print(f"total  {sum(groups.values()) // 60} h {sum(groups.values()) % 60:02d} min  (work before the first commit is not included)")
