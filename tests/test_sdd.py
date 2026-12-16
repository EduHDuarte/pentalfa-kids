"""The stage gate: who may write what, and when an approval stops counting.

Each test builds a throwaway repository in tmp_path, so nothing here reads the real specs/.
"""

import json
import subprocess

import pytest

import on_stop
import sdd
import stage_gate

TODAY = "2026-11-30"


def write(root, rel, text="draft\n"):
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def approve_through(root, last_stage):
    """Give every stage up to `last_stage` one document, and approve them in order."""
    for stage in sdd.DOC_STAGES[:last_stage]:
        write(root, f"{stage.folder}/doc.md")
    sdd.approve(root, [s.folder for s in sdd.DOC_STAGES[:last_stage]], TODAY)


# --- where a path belongs -------------------------------------------------------------------


@pytest.mark.parametrize(
    "rel, expected",
    [
        ("specs/1-product/spec.md", 1),
        ("specs/3-screens/menu/mockup.html", 3),
        ("specs/5-architecture/stack.md", 5),
        ("game/index.html", 6),
        ("package.json", 6),
        ("src/engine.css", 6),
        ("specs/2-flows/README.md", None),
        ("specs/README.md", None),
        ("specs/approvals.json", None),
        ("docs/Pentalfa.pdf", None),
        ("tools/sdd.py", None),
        ("tests/test_sdd.py", None),
        (".claude/settings.json", None),
        ("CLAUDE.md", None),
        (".gitignore", None),
    ],
)
def test_every_path_has_one_owner(rel, expected):
    stage = sdd.stage_of(rel)
    assert (stage.number if stage else None) == expected


def test_readmes_and_dotfiles_are_not_deliverables(tmp_path):
    write(tmp_path, "specs/1-product/README.md")
    write(tmp_path, "specs/1-product/.DS_Store")
    write(tmp_path, "specs/1-product/spec.md")
    assert sdd.documents(tmp_path, sdd.STAGES[0]) == ["specs/1-product/spec.md"]


# --- the gate -------------------------------------------------------------------------------


def test_an_empty_stage_is_not_an_approved_one(tmp_path):
    assert "no documents yet" in sdd.blocked_by(tmp_path, "specs/2-flows/play.md")


def test_the_first_stage_is_always_open(tmp_path):
    assert sdd.blocked_by(tmp_path, "specs/1-product/spec.md") is None


def test_approving_upstream_opens_the_next_stage_and_only_that(tmp_path):
    write(tmp_path, "specs/1-product/spec.md")
    assert sdd.blocked_by(tmp_path, "specs/2-flows/play.md")

    sdd.approve(tmp_path, ["specs/1-product/spec.md"], TODAY)

    assert sdd.blocked_by(tmp_path, "specs/2-flows/play.md") is None
    assert sdd.blocked_by(tmp_path, "specs/3-screens/menu.md")


def test_meta_paths_are_never_gated(tmp_path):
    for rel in ("docs/adr/0001.md", "tools/x.py", "CLAUDE.md", "specs/4-components/README.md"):
        assert sdd.blocked_by(tmp_path, rel) is None


def test_the_build_opens_only_when_every_spec_stage_is_approved(tmp_path):
    approve_through(tmp_path, 4)
    assert "stage 5 (architecture)" in sdd.blocked_by(tmp_path, "game/index.html")

    approve_through(tmp_path, 5)
    assert sdd.blocked_by(tmp_path, "game/index.html") is None


# --- when an approval stops counting --------------------------------------------------------


def test_editing_an_approved_document_unapproves_it(tmp_path):
    approve_through(tmp_path, 1)
    write(tmp_path, "specs/1-product/doc.md", "edited after approval\n")

    [stage1, *_] = sdd.report(tmp_path)
    assert stage1.docs == {"specs/1-product/doc.md": sdd.CHANGED}
    assert sdd.blocked_by(tmp_path, "specs/2-flows/play.md")


def test_adding_a_document_to_an_approved_stage_reopens_it(tmp_path):
    approve_through(tmp_path, 1)
    write(tmp_path, "specs/1-product/levels.md")
    assert "levels.md is pending" in sdd.blocked_by(tmp_path, "specs/2-flows/play.md")


def test_an_upstream_change_makes_downstream_approvals_stale(tmp_path):
    approve_through(tmp_path, 2)
    write(tmp_path, "specs/1-product/doc.md", "the spec changed\n")
    sdd.approve(tmp_path, ["specs/1-product"], TODAY)  # the user re-approves the spec...

    stage2 = sdd.report(tmp_path)[1]
    assert stage2.docs == {"specs/2-flows/doc.md": sdd.STALE}  # ...the flows must be re-checked
    assert sdd.blocked_by(tmp_path, "specs/3-screens/menu.md")

    sdd.approve(tmp_path, ["specs/2-flows"], TODAY)
    assert sdd.blocked_by(tmp_path, "specs/3-screens/menu.md") is None


# --- approving ------------------------------------------------------------------------------


def test_a_stage_cannot_be_approved_before_its_upstream(tmp_path):
    write(tmp_path, "specs/1-product/spec.md")
    write(tmp_path, "specs/2-flows/play.md")
    with pytest.raises(sdd.ApprovalError, match="before stage 1"):
        sdd.approve(tmp_path, ["specs/2-flows/play.md"], TODAY)
    assert sdd.load_ledger(tmp_path) == {}


def test_a_refused_approval_writes_nothing_at_all(tmp_path):
    write(tmp_path, "specs/1-product/spec.md")
    with pytest.raises(sdd.ApprovalError):
        sdd.approve(tmp_path, ["specs/1-product/spec.md", "docs/notes.md"], TODAY)
    assert sdd.load_ledger(tmp_path) == {}


def test_consecutive_stages_can_be_approved_in_one_call(tmp_path):
    write(tmp_path, "specs/1-product/spec.md")
    write(tmp_path, "specs/2-flows/play.md")
    sdd.approve(tmp_path, ["specs/2-flows", "specs/1-product"], TODAY)
    assert all(r.approved for r in sdd.report(tmp_path)[:2])


@pytest.mark.parametrize("target", ["docs/notes.md", "game/index.html", "specs/1-product/nope.md"])
def test_only_existing_spec_documents_can_be_approved(tmp_path, target):
    write(tmp_path, "docs/notes.md")
    write(tmp_path, "game/index.html")
    with pytest.raises(sdd.ApprovalError, match="not a spec document"):
        sdd.approve(tmp_path, [target], TODAY)


def test_approvals_of_deleted_documents_are_forgotten(tmp_path):
    write(tmp_path, "specs/1-product/old.md")
    write(tmp_path, "specs/1-product/spec.md")
    sdd.approve(tmp_path, ["specs/1-product"], TODAY)
    (tmp_path / "specs/1-product/old.md").unlink()
    sdd.approve(tmp_path, ["specs/1-product"], TODAY)
    assert list(sdd.load_ledger(tmp_path)) == ["specs/1-product/spec.md"]


# --- the PreToolUse hook --------------------------------------------------------------------


def edit(tmp_path, rel):
    return {"tool_name": "Edit", "tool_input": {"file_path": str(tmp_path / rel)}}


def bash(command):
    return {"tool_name": "Bash", "tool_input": {"command": command}}


def test_the_hook_denies_writing_ahead_of_approval(tmp_path):
    kind, reason = stage_gate.decide(edit(tmp_path, "specs/2-flows/play.md"), tmp_path)
    assert kind == "deny" and "stage 1 (product)" in reason


def test_the_hook_allows_the_open_stage_meta_paths_and_paths_outside_the_repo(tmp_path):
    assert stage_gate.decide(edit(tmp_path, "specs/1-product/spec.md"), tmp_path) is None
    assert stage_gate.decide(edit(tmp_path, "docs/adr/0001.md"), tmp_path) is None
    outside = {"tool_name": "Write", "tool_input": {"file_path": "/tmp/scratch/notes.md"}}
    assert stage_gate.decide(outside, tmp_path) is None


def test_the_ledger_cannot_be_edited_by_hand(tmp_path):
    kind, _ = stage_gate.decide(edit(tmp_path, "specs/approvals.json"), tmp_path)
    assert kind == "deny"
    kind, _ = stage_gate.decide(bash("echo '{}' > specs/approvals.json"), tmp_path)
    assert kind == "deny"
    assert stage_gate.decide(bash("git add specs/approvals.json"), tmp_path) is None


def test_approving_from_the_agent_asks_the_user(tmp_path):
    kind, _ = stage_gate.decide(bash("python3 tools/sdd.py approve specs/1-product"), tmp_path)
    assert kind == "ask"
    assert stage_gate.decide(bash("python3 tools/sdd.py status"), tmp_path) is None


def test_shell_redirection_into_a_locked_stage_is_denied_but_reading_is_not(tmp_path):
    event = bash(f"cat > {tmp_path}/specs/3-screens/menu.md <<'EOF'\nx\nEOF")
    event["cwd"] = str(tmp_path)
    kind, _ = stage_gate.decide(event, tmp_path)
    assert kind == "deny"

    relative = bash("tee -a specs/2-flows/play.md < notes.txt")
    relative["cwd"] = str(tmp_path)
    assert stage_gate.decide(relative, tmp_path)[0] == "deny"

    read = bash("cat specs/3-screens/menu.md 2>/dev/null >&2")
    read["cwd"] = str(tmp_path)
    assert stage_gate.decide(read, tmp_path) is None


# --- the Stop backstop ----------------------------------------------------------------------


def test_the_backstop_reports_files_written_around_the_gate(tmp_path):
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    write(tmp_path, "specs/1-product/spec.md")
    write(tmp_path, "specs/2-flows/play.md")  # as if written by a script the hook never saw
    write(tmp_path, "docs/notes.md")

    found = on_stop.violations(tmp_path)

    assert len(found) == 1 and found[0].startswith("specs/2-flows/play.md")


def test_the_backstop_ignores_deletions(tmp_path):
    subprocess.run(["git", "init", "-q"], cwd=tmp_path, check=True)
    write(tmp_path, "game/index.html")
    subprocess.run(["git", "add", "."], cwd=tmp_path, check=True)
    subprocess.run(
        ["git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "x"],
        cwd=tmp_path,
        check=True,
    )
    (tmp_path / "game/index.html").unlink()
    assert on_stop.violations(tmp_path) == []


def test_the_ledger_is_stable_json(tmp_path):
    approve_through(tmp_path, 1)
    raw = (tmp_path / "specs/approvals.json").read_text()
    assert raw.endswith("\n")
    entry = json.loads(raw)["specs/1-product/doc.md"]
    assert set(entry) == {"sha256", "basis", "approved"} and entry["approved"] == TODAY
