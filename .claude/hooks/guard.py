#!/usr/bin/env python3
"""PreToolUse guard. Exit 2 blocks the tool call and shows stderr to the agent.

Blocks edits to the input files and `git commit` on main once it has a commit.
Stops accidents, not a determined bypass.
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.environ.get("CLAUDE_PROJECT_DIR", os.getcwd())
PROTECTED = ("data/sessions.csv", "docs/brief.md")
# a shell segment that writes to PATH: redirect into it, or a modifying command that names it
WRITES = r"(>\s*\S*PATH|\b(sed\s+-i|mv|rm|tee|truncate|git\s+(checkout|restore|rm))\b[^|;&]*PATH)"


def block(reason):
    print(reason, file=sys.stderr)
    sys.exit(2)


def git(*args):
    return subprocess.run(["git", "-C", ROOT, *args], capture_output=True, text=True)


try:
    event = json.load(sys.stdin)
except ValueError:
    sys.exit(0)  # not a hook event
tool, args = event.get("tool_name", ""), event.get("tool_input") or {}

if tool in ("Edit", "Write", "MultiEdit", "NotebookEdit"):
    target = args.get("file_path") or args.get("notebook_path") or ""
    path = os.path.relpath(os.path.realpath(os.path.join(ROOT, target)), os.path.realpath(ROOT))
    if path in PROTECTED:
        block(f"{path} is an input file and must not be edited: the golden numbers depend on it.")

if tool == "Bash":
    command = args.get("command", "")
    if any(re.search(WRITES.replace("PATH", re.escape(p)), command) for p in PROTECTED):
        block("This command may change an input file. Read it without writing.")
    if re.search(r"\bgit\b(\s+-\S+(\s+\S+)?)*\s+commit\b", command):
        on_main = git("symbolic-ref", "--short", "HEAD").stdout.strip() == "main"
        has_commit = git("rev-parse", "--verify", "HEAD").returncode == 0
        if on_main and has_commit:
            block("Do not commit to main. Create a branch for the task group and open a pull request.")
