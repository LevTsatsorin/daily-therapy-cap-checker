#!/usr/bin/env python3
"""Stop gate. Sends the agent back once, with the log, if a check fails.

A prompt to fix, not the final gate: CI is. HOOK_DRY=1 prints the plan and exits.
"""
import json
import os
import subprocess
import sys

ROOT = os.environ.get("CLAUDE_PROJECT_DIR", os.getcwd())

try:
    event = json.load(sys.stdin)
except ValueError:
    event = {}
if event.get("stop_hook_active"):
    sys.exit(0)  # already sent back once this turn; do not loop

checks = [["openspec", "validate", "--all", "--strict"]]
if os.path.exists(os.path.join(ROOT, "package.json")):
    checks.append(["pnpm", "verify"])

if os.environ.get("HOOK_DRY"):
    print("would run:", checks)
    sys.exit(0)

for cmd in checks:
    try:
        run = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=80)
        ok, log = run.returncode == 0, run.stdout + run.stderr
    except (OSError, subprocess.TimeoutExpired) as error:
        ok, log = False, str(error)
    if not ok:
        tail = "\n".join(log.splitlines()[-40:])
        print(json.dumps({"decision": "block", "reason": f"`{' '.join(cmd)}` failed. Fix it before stopping.\n{tail}"}))
        sys.exit(0)
