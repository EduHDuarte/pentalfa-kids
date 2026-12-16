#!/usr/bin/env python3
"""PreToolUse hook: the gate between spec stages, and the guard on approvals.

- A file in stage N may be written only when stages 1..N-1 are approved (see tools/sdd.py).
  That covers Write/Edit, and shell redirections (`cat > path`, `tee path`) into a gated path.
- specs/approvals.json is changed only by `sdd.py approve`, never by hand or by shell.
- `sdd.py approve` run by the agent goes through a permission prompt: approving is the user's
  act, so the user confirms it even in auto mode.

Hook contract (Claude Code): stdin carries tool_name, tool_input and cwd. A JSON decision on
stdout denies or asks; exit 0 with no output allows. A hook must never wedge the session, so
an internal failure is reported on stderr and the call is allowed.
"""

from __future__ import annotations

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))

import sdd  # noqa: E402

APPROVE = re.compile(r"\bsdd\.py\b.*\bapprove\b")
REDIRECT_TARGET = re.compile(r"(?:>>?|\btee\b(?:\s+-a)?)\s*['\"]?([^\s'\";|&<>()]+)")
READ_ONLY_GIT = re.compile(r"^\s*git\s+(add|diff|log|show|status)\b[^;&|<>]*$")
LEDGER_FILE = pathlib.PurePosixPath(sdd.LEDGER).name


def relative(path: str, root: pathlib.Path, cwd: str | None) -> str | None:
    """`path` relative to the repo root in POSIX form, or None if it lies outside the repo."""
    p = pathlib.Path(path).expanduser()
    if not p.is_absolute():
        p = pathlib.Path(cwd or root) / p
    try:
        return p.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        return None


def write_decision(rel: str, root: pathlib.Path) -> tuple[str, str] | None:
    if rel == sdd.LEDGER:
        return (
            "deny",
            f"{sdd.LEDGER} is written only by `python3 tools/sdd.py approve`, and approving is "
            "the user's act. Present the documents and ask the user to approve them.",
        )
    reason = sdd.blocked_by(root, rel)
    if reason:
        return (
            "deny",
            f"Stage gate: {reason}\nDo not work around this. Finish the earlier stage and wait "
            "for the user's approval; `python3 tools/sdd.py status` shows where things stand.",
        )
    return None


def bash_decision(command: str, root: pathlib.Path, cwd: str | None) -> tuple[str, str] | None:
    if APPROVE.search(command):
        return (
            "ask",
            "Approving a spec is your decision. Allow only if you reviewed these documents and "
            "want them approved exactly as they are now.",
        )
    if LEDGER_FILE in command and not READ_ONLY_GIT.match(command):
        return (
            "deny",
            f"{sdd.LEDGER} is changed only by `python3 tools/sdd.py approve`. "
            "Read the pipeline state with `python3 tools/sdd.py status`.",
        )
    for target in REDIRECT_TARGET.findall(command):
        rel = relative(target, root, cwd)
        if rel is not None:
            decision = write_decision(rel, root)
            if decision:
                return decision
    return None


def decide(event: dict, root: pathlib.Path = ROOT) -> tuple[str, str] | None:
    tool = event.get("tool_name")
    data = event.get("tool_input") or {}
    cwd = event.get("cwd")
    if tool == "Bash":
        return bash_decision(data.get("command") or "", root, cwd)
    path = data.get("file_path") or data.get("notebook_path")
    if not path:
        return None
    rel = relative(path, root, cwd)
    return None if rel is None else write_decision(rel, root)


def main() -> int:
    try:
        event = json.load(sys.stdin)
    except (json.JSONDecodeError, ValueError):
        return 0
    try:
        decision = decide(event)
    except Exception as exc:  # noqa: BLE001 -- see the module docstring
        sys.stderr.write(f"stage gate could not run: {exc}\n")
        return 1
    if decision:
        kind, reason = decision
        print(
            json.dumps(
                {
                    "hookSpecificOutput": {
                        "hookEventName": "PreToolUse",
                        "permissionDecision": kind,
                        "permissionDecisionReason": reason,
                    }
                }
            )
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
