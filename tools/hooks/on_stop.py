#!/usr/bin/env python3
"""Stop hook: the backstop for the stage gate.

The PreToolUse gate sees Write, Edit and shell redirections. It cannot see a file written by a
script, `cp`, `sed -i` and the like. So before a turn ends, every new or modified file in the
working tree is checked against the same gate, and anything sitting in a locked stage is shown
to the user -- the person whose approval was skipped.

It warns and never blocks: a blocking stop hook would trap the agent in a loop it cannot
resolve, because only the user can approve the upstream.
"""

from __future__ import annotations

import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))

import sdd  # noqa: E402


def changed_paths(root: pathlib.Path) -> list[str]:
    """New and modified files in the working tree. Deletions are not writes ahead of approval."""
    out = subprocess.run(
        ["git", "status", "--porcelain", "-z", "--untracked-files=all"],
        cwd=root,
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    entries = out.split("\0")
    paths, i = [], 0
    while i < len(entries):
        entry = entries[i]
        i += 1
        if len(entry) < 4:
            continue
        status, path = entry[:2], entry[3:]
        if status[0] in "RC":
            i += 1  # -z puts a rename's source in the next field
        if (root / path).is_file():
            paths.append(path)
    return sorted(paths)


def violations(root: pathlib.Path) -> list[str]:
    ledger = sdd.load_ledger(root)
    found = []
    for rel in changed_paths(root):
        reason = sdd.blocked_by(root, rel, ledger)
        if reason:
            found.append(reason)
    return found


def main() -> int:
    try:
        json.load(sys.stdin)
    except (json.JSONDecodeError, ValueError):
        pass
    try:
        found = violations(ROOT)
    except Exception as exc:  # noqa: BLE001 -- a stop hook must never wedge the session
        sys.stderr.write(f"stage gate backstop could not run: {exc}\n")
        return 0
    if found:
        message = "Stage gate: files changed in a stage whose upstream is not approved.\n"
        message += "\n".join(f"- {v}" for v in found)
        print(json.dumps({"systemMessage": message}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
