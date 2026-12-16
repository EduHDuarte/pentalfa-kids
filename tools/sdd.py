#!/usr/bin/env python3
"""The spec-driven pipeline: stages, approvals, and the gate between them.

Every deliverable belongs to a stage. A stage may be written only once every earlier stage is
approved, and only the user approves. An approval records the SHA-256 of the exact bytes the
user reviewed, plus a fingerprint of the upstream they reviewed it against. So:

- editing an approved document un-approves it        -> "changed"
- changing anything upstream un-approves it as well  -> "stale"

Nobody has to remember to reset a status field; the hashes do it.

    python3 tools/sdd.py status              where the pipeline stands -- start every session here
    python3 tools/sdd.py approve <path>...   the user's act: approve documents or whole stages

Standard library only. Build-time tooling; nothing here ships.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import sys
from dataclasses import dataclass

ROOT = pathlib.Path(__file__).resolve().parents[1]
LEDGER = "specs/approvals.json"

APPROVED = "approved"
CHANGED = "changed"  # edited after approval
STALE = "stale"  # unchanged, but something upstream changed since it was approved
PENDING = "pending"  # never approved


@dataclass(frozen=True)
class Stage:
    number: int
    name: str
    folder: str | None  # None for the build stage: everything no other stage or meta path claims


STAGES = (
    Stage(1, "product", "specs/1-product"),
    Stage(2, "flows", "specs/2-flows"),
    Stage(3, "screens", "specs/3-screens"),
    Stage(4, "components", "specs/4-components"),
    Stage(5, "architecture", "specs/5-architecture"),
    Stage(6, "build", None),
)
DOC_STAGES = STAGES[:-1]
BUILD = STAGES[-1]

# Paths no stage owns -- process, tooling and evidence. Writing them is never gated.
META_DIRS = frozenset({".agents", ".claude", ".github", "docs", "tools", "tests"})
META_ROOT_FILES = frozenset({"skills-lock.json"})


class ApprovalError(Exception):
    """An approval that must not be recorded. Nothing is written when this is raised."""


# --- where a path belongs -------------------------------------------------------------------


def stage_of(rel: str) -> Stage | None:
    """The stage that owns `rel` (POSIX, relative to the repo root), or None for meta paths."""
    parts = pathlib.PurePosixPath(rel).parts
    if not parts or parts[0] == "..":
        return None
    for stage in DOC_STAGES:
        prefix = stage.folder + "/"
        if rel.startswith(prefix):
            # A stage's README is guidance about the stage, not a deliverable of it.
            return None if rel == prefix + "README.md" else stage
    if parts[0] == "specs" or parts[0] in META_DIRS:
        return None
    if len(parts) == 1 and (rel.startswith(".") or rel.endswith(".md") or rel in META_ROOT_FILES):
        return None
    return BUILD


def documents(root: pathlib.Path, stage: Stage) -> list[str]:
    """Every deliverable of a documentation stage. Dotfiles (.DS_Store) are not deliverables."""
    base = root / stage.folder
    if not base.is_dir():
        return []
    found = []
    for path in base.rglob("*"):
        if not path.is_file() or any(p.startswith(".") for p in path.relative_to(base).parts):
            continue
        rel = path.relative_to(root).as_posix()
        if stage_of(rel) == stage:
            found.append(rel)
    return sorted(found)


# --- hashes and the ledger ------------------------------------------------------------------


def digest(root: pathlib.Path, rel: str) -> str:
    return hashlib.sha256((root / rel).read_bytes()).hexdigest()


def basis(root: pathlib.Path, stage: Stage) -> str:
    """Fingerprint of everything upstream of `stage`: what an approval was given against."""
    h = hashlib.sha256()
    for upstream in DOC_STAGES:
        if upstream.number >= stage.number:
            break
        for rel in documents(root, upstream):
            h.update(f"{rel}\0{digest(root, rel)}\n".encode())
    return h.hexdigest()


def load_ledger(root: pathlib.Path) -> dict:
    path = root / LEDGER
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8") or "{}")
    except json.JSONDecodeError as exc:
        raise ValueError(f"{LEDGER} is not valid JSON ({exc}); restore it from git") from exc


def save_ledger(root: pathlib.Path, ledger: dict) -> None:
    path = root / LEDGER
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(ledger, indent=2, sort_keys=True) + "\n", encoding="utf-8")


# --- status ---------------------------------------------------------------------------------


@dataclass
class StageReport:
    stage: Stage
    docs: dict[str, str]  # rel path -> APPROVED | CHANGED | STALE | PENDING

    @property
    def approved(self) -> bool:
        return bool(self.docs) and all(s == APPROVED for s in self.docs.values())

    def why_not(self) -> str:
        if not self.docs:
            return "it has no documents yet"
        waiting = [f"{rel} is {s}" for rel, s in self.docs.items() if s != APPROVED]
        return "; ".join(waiting)


def report(root: pathlib.Path, ledger: dict | None = None) -> list[StageReport]:
    ledger = load_ledger(root) if ledger is None else ledger
    reports = []
    for stage in DOC_STAGES:
        current_basis = basis(root, stage)
        docs = {}
        for rel in documents(root, stage):
            entry = ledger.get(rel)
            if entry is None:
                docs[rel] = PENDING
            elif entry.get("sha256") != digest(root, rel):
                docs[rel] = CHANGED
            elif entry.get("basis") != current_basis:
                docs[rel] = STALE
            else:
                docs[rel] = APPROVED
        reports.append(StageReport(stage, docs))
    return reports


def blocked_by(root: pathlib.Path, rel: str, ledger: dict | None = None) -> str | None:
    """Why `rel` may not be written yet, or None if it may."""
    stage = stage_of(rel)
    if stage is None:
        return None
    for r in report(root, ledger):
        if r.stage.number >= stage.number:
            break
        if not r.approved:
            return (
                f"{rel} belongs to stage {stage.number} ({stage.name}), and stage "
                f"{r.stage.number} ({r.stage.name}) is not approved: {r.why_not()}."
            )
    return None


# --- approving ------------------------------------------------------------------------------


def approve(root: pathlib.Path, targets: list[str], today: str) -> list[str]:
    """Record the user's approval of `targets` (documents or whole stage folders).

    Stages are processed in order, so one call may approve a stage and the one after it. Either
    every target is approved or, on ApprovalError, nothing is written.
    """
    chosen: set[str] = set()
    for target in targets:
        rel = target.rstrip("/")
        folder_stage = next((s for s in DOC_STAGES if rel == s.folder), None)
        if folder_stage is not None:
            docs = documents(root, folder_stage)
            if not docs:
                raise ApprovalError(f"{rel} has no documents to approve")
            chosen.update(docs)
            continue
        stage = stage_of(rel)
        if stage is None or stage == BUILD or not (root / rel).is_file():
            raise ApprovalError(
                f"{rel} is not a spec document; approve files inside specs/<n>-<stage>/ "
                "or a whole stage folder"
            )
        chosen.add(rel)

    ledger = load_ledger(root)
    for stage in DOC_STAGES:
        batch = sorted(rel for rel in chosen if stage_of(rel) == stage)
        if not batch:
            continue
        for r in report(root, ledger):
            if r.stage.number >= stage.number:
                break
            if not r.approved:
                raise ApprovalError(
                    f"stage {stage.number} ({stage.name}) cannot be approved before stage "
                    f"{r.stage.number} ({r.stage.name}): {r.why_not()}"
                )
        stage_basis = basis(root, stage)
        for rel in batch:
            ledger[rel] = {"sha256": digest(root, rel), "basis": stage_basis, "approved": today}

    for rel in [r for r in ledger if not (root / r).is_file()]:
        del ledger[rel]  # an approval of a document that no longer exists means nothing
    save_ledger(root, ledger)
    return sorted(chosen)


# --- CLI ------------------------------------------------------------------------------------


def render_status(root: pathlib.Path) -> str:
    lines = ["Spec pipeline -- approvals are recorded in " + LEDGER, ""]
    current = None
    for r in report(root):
        approved = sum(s == APPROVED for s in r.docs.values())
        count = f"{approved}/{len(r.docs)} approved" if r.docs else ""
        if current is not None:
            state = "locked"
        elif r.approved:
            state = "approved"
        else:
            state = "in review" if r.docs else "not started"
            current = r
        lines.append(f"  {r.stage.number}  {r.stage.name:<13} {state:<12} {count}".rstrip())
        if r is current:
            for rel, s in r.docs.items():
                if s != APPROVED:
                    lines.append(f"       - {s:<8} {rel}")
    lines.append(f"  6  build         {'locked' if current else 'open'}")
    lines.append("")
    if current is None:
        lines.append("Next: every spec stage is approved -- the build stage is open.")
    elif not current.docs:
        lines.append(
            f"Next: draft stage {current.stage.number} ({current.stage.name}); "
            f"see {current.stage.folder}/README.md."
        )
    else:
        lines.append(
            f"Next: the user reviews stage {current.stage.number} ({current.stage.name}); "
            f"once satisfied, they approve it: python3 tools/sdd.py approve {current.stage.folder}"
        )
    return "\n".join(lines)


def to_rel(root: pathlib.Path, arg: str) -> str:
    rel = os.path.relpath(pathlib.Path(arg).resolve(), root.resolve())
    if rel.startswith(".."):
        raise ApprovalError(f"{arg} is outside the repository")
    return pathlib.PurePath(rel).as_posix()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="sdd.py", description=__doc__.split("\n")[0])
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("status", help="show where the pipeline stands")
    approve_cmd = sub.add_parser("approve", help="approve documents or whole stage folders")
    approve_cmd.add_argument("paths", nargs="+")
    args = parser.parse_args(argv)

    if args.command == "status":
        print(render_status(ROOT))
        return 0

    try:
        approved = approve(ROOT, [to_rel(ROOT, p) for p in args.paths], dt.date.today().isoformat())
    except ApprovalError as exc:
        print(f"Nothing approved: {exc}", file=sys.stderr)
        return 1
    for rel in approved:
        print(f"approved  {rel}")
    print()
    print(render_status(ROOT))
    return 0


if __name__ == "__main__":
    sys.exit(main())
