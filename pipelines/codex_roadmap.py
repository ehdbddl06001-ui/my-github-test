#!/usr/bin/env python3
"""codex_roadmap.py — MedKOS 1~4주차 Codex 연속 실행기 및 검증 게이트.

AGENTS.md · CLAUDE.md · prompts/codex_roadmap.json 규칙에 맞춰
Task 1-1 ~ Task 4-3 을 순차 실행하고, 각 단계마다 회귀 테스트를 자동 검증한다.
실행 상태와 로그는 gitignored 경로(.private/)에만 저장한다.
"""
from __future__ import annotations

import argparse
import json
import os
import shlex
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "prompts" / "codex_roadmap.json"
PRIVATE_DIR = ROOT / ".private"
STATE_PATH = PRIVATE_DIR / "codex_roadmap_state.json"
LOGS_DIR = PRIVATE_DIR / "codex_logs"


def _utf8_stdio() -> None:
    for stream in (sys.stdout, sys.stderr):
        reconf = getattr(stream, "reconfigure", None)
        if callable(reconf):
            try:
                reconf(encoding="utf-8", errors="replace")
            except Exception:
                pass


def _py_env() -> dict[str, str]:
    env = os.environ.copy()
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONUTF8"] = "1"
    return env


def _now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def load_manifest(path: Path = MANIFEST_PATH) -> dict[str, Any]:
    """Load and minimally validate prompts/codex_roadmap.json."""
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("tasks"), list):
        raise ValueError(f"Invalid manifest structure: {path}")
    return data


def load_state(state_path: Path = STATE_PATH) -> dict[str, Any]:
    """Load runner state from .private/codex_roadmap_state.json."""
    if not state_path.exists():
        return {"tasks": {}}
    data = json.loads(state_path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("tasks"), dict):
        return {"tasks": {}}
    return data


def save_state(state: dict[str, Any], state_path: Path = STATE_PATH) -> None:
    """Persist runner state atomically under .private/."""
    state_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = state_path.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(state_path)


def extract_section_by_prefix(md_text: str, prefix: str) -> str:
    """Extract a top-level `## ` section matching `prefix`, ignoring headings inside code fences."""
    lines = md_text.splitlines()
    captured: list[str] = []
    in_section = False
    in_fence = False
    for line in lines:
        stripped = line.strip()
        if stripped.startswith("```"):
            in_fence = not in_fence
        if not in_fence and line.startswith("## "):
            if in_section:
                break
            if line.startswith(prefix):
                in_section = True
        if in_section:
            captured.append(line)
    return "\n".join(captured).strip()


def extract_prompt(task: dict[str, Any], root: Path = ROOT) -> str:
    """Assemble the full Codex execution prompt from the task's spec file."""
    spec_path = root / task["spec_file"]
    if not spec_path.exists():
        raise FileNotFoundError(f"Spec file not found: {spec_path}")
    text = spec_path.read_text(encoding="utf-8")

    guardrails = extract_section_by_prefix(text, "## 0.")
    task_body = extract_section_by_prefix(text, task["section_heading"])
    verify_sec = extract_section_by_prefix(text, "## 검증")

    if not guardrails:
        raise ValueError(f"Missing '## 0.' guardrails section in {spec_path}")
    if not task_body:
        raise ValueError(f"Missing '{task['section_heading']}' section in {spec_path}")
    if not verify_sec:
        raise ValueError(f"Missing '## 검증' section in {spec_path}")

    verify_lines = "\n".join(f"- `{cmd}`" for cmd in task.get("verify_cmds", []))
    optional_cmds = task.get("post_verify_cmds_if_exists", [])
    if optional_cmds:
        verify_lines += "\n" + "\n".join(f"- `{cmd}` (파일 생성 시)" for cmd in optional_cmds)

    header = "\n".join([
        f"# MedKOS Codex Execution Task: {task['id']} ({task['version']} / Week {task['week']})",
        f"- **작업 제목**: {task['title']}",
        f"- **목표 브랜치**: `{task['branch']}` (`main` 직접 커밋 금지)",
        f"- **기준 문서**: 반드시 `AGENTS.md` 와 `CLAUDE.md` 를 먼저 확인하고 준수하세요.",
        "- **작업 범위**: 아래 지정된 단일 태스크만 정확히 구현하고, 기존 테스트·가드레일을 통과시키세요.",
        "- **Windows Python 실행**: `PYTHONIOENCODING=utf-8` 및 `PYTHONUTF8=1` 을 항상 적용하세요.",
    ])

    return (
        f"{header}\n\n---\n\n{guardrails}\n\n---\n\n{task_body}\n\n---\n\n"
        f"## 이번 태스크 필수 검증 명령\n{verify_lines}\n\n{verify_sec}\n"
    )


def _git(args: list[str], root: Path = ROOT) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["git", *args],
        cwd=root,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        env=_py_env(),
    )


def current_branch(root: Path = ROOT) -> str:
    res = _git(["branch", "--show-current"], root=root)
    return res.stdout.strip()


def is_dirty(root: Path = ROOT) -> bool:
    res = _git(["status", "--porcelain"], root=root)
    return bool(res.stdout.strip())


def ensure_branch(branch: str, base_branch: str, allow_dirty: bool, root: Path = ROOT) -> None:
    """Ensure we are on `branch` (never on `main` directly)."""
    if branch == "main" or not branch.startswith("codex/"):
        raise ValueError(f"Unsafe target branch '{branch}': must start with 'codex/'")
    curr = current_branch(root=root)
    if curr == branch:
        return
    if is_dirty(root=root) and not allow_dirty:
        raise RuntimeError(
            f"Working tree is dirty on '{curr}'. Commit/stash changes or pass --allow-dirty before switching to '{branch}'."
        )
    exists = _git(["show-ref", "--verify", "--quiet", f"refs/heads/{branch}"], root=root).returncode == 0
    if exists:
        res = _git(["checkout", branch], root=root)
    else:
        start_ref = base_branch if curr == base_branch else curr or base_branch
        res = _git(["checkout", "-b", branch, start_ref], root=root)
    if res.returncode != 0:
        raise RuntimeError(f"Failed to checkout '{branch}': {res.stderr.strip()}")


def select_tasks(
    tasks: list[dict[str, Any]],
    state: dict[str, Any],
    week: int | None,
    task_id: str | None,
    from_id: str | None,
    run_all: bool,
    resume: bool,
) -> list[dict[str, Any]]:
    """Select the ordered queue of tasks to inspect or execute."""
    if task_id:
        matched = [t for t in tasks if t["id"] == task_id]
        if not matched:
            raise ValueError(f"Unknown task id: {task_id}")
        return matched
    if week is not None:
        matched = [t for t in tasks if t["week"] == week]
        if not matched:
            raise ValueError(f"No tasks found for week {week}")
        return matched
    if from_id:
        ids = [t["id"] for t in tasks]
        if from_id not in ids:
            raise ValueError(f"Unknown --from task id: {from_id}")
        return tasks[ids.index(from_id):]
    if resume:
        task_states = state.get("tasks", {})
        pending = [t for t in tasks if task_states.get(t["id"], {}).get("status") != "done"]
        return pending
    if run_all:
        return list(tasks)
    return []


def _split_cmd(cmd: str) -> list[str]:
    parts = shlex.split(cmd, posix=(os.name != "nt"))
    if parts and parts[0] in ("python", "python3"):
        parts[0] = sys.executable
    return parts


def _run_and_log(cmd: list[str], log_handle: Any, root: Path = ROOT, stdin_text: str | None = None) -> int:
    log_handle.write(f"\n$ {' '.join(cmd)}\n")
    log_handle.flush()
    proc = subprocess.Popen(
        cmd,
        cwd=root,
        stdin=subprocess.PIPE if stdin_text is not None else None,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
        env=_py_env(),
    )
    if stdin_text is not None and proc.stdin is not None:
        proc.stdin.write(stdin_text)
        proc.stdin.close()
    assert proc.stdout is not None
    for line in proc.stdout:
        sys.stdout.write(line)
        log_handle.write(line)
    sys.stdout.flush()
    log_handle.flush()
    return proc.wait()


def print_status(tasks: list[dict[str, Any]], state: dict[str, Any]) -> None:
    task_states = state.get("tasks", {})
    print(f"{'Week':<5} {'ID':<7} {'Ver':<5} {'Status':<10} {'Branch':<28} {'Commit':<10} {'Title'}")
    print("-" * 105)
    for t in tasks:
        st = task_states.get(t["id"], {})
        status = st.get("status", "pending")
        commit = (st.get("commit") or "-")[:8]
        print(f"W{t['week']:<4} {t['id']:<7} {t['version']:<5} {status:<10} {t['branch']:<28} {commit:<10} {t['title']}")


def dry_run_queue(queue: list[dict[str, Any]], base_branch: str) -> int:
    print(f"Dry-run validation ({len(queue)} tasks, base={base_branch}):")
    for t in queue:
        prompt = extract_prompt(t)
        print(f"  [OK] {t['id']} ({t['branch']}) | prompt={len(prompt)} chars | verify={len(t.get('verify_cmds', []))} cmds")
    return 0


def run_queue(
    queue: list[dict[str, Any]],
    manifest: dict[str, Any],
    state: dict[str, Any],
    args: argparse.Namespace,
) -> int:
    if not queue:
        print("No tasks selected. Use --all, --week N, --task ID, --from ID, or --resume.")
        return 1

    codex_path = shutil.which(args.codex_bin)
    if not codex_path:
        first_id = queue[0]["id"]
        print(
            f"[ERROR] Codex CLI '{args.codex_bin}' was not found on PATH.\n"
            f"Install Codex CLI (or pass --codex-bin <path>), or inspect/copy the prompt directly:\n"
            f"  python pipelines/codex_roadmap.py --print-prompt {first_id}",
            file=sys.stderr,
        )
        return 2

    LOGS_DIR.mkdir(parents=True, exist_ok=True)
    extra_args = shlex.split(args.extra_args, posix=(os.name != "nt")) if args.extra_args else []
    base_branch = manifest.get("base_branch", "main")

    for t in queue:
        tid = t["id"]
        print(f"\n=== [{tid}] {t['title']} ({t['branch']}) ===")
        try:
            ensure_branch(t["branch"], base_branch, allow_dirty=args.allow_dirty)
        except Exception as exc:
            print(f"[ERROR] Branch preparation failed: {exc}", file=sys.stderr)
            return 1

        prompt = extract_prompt(t)
        ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        log_path = LOGS_DIR / f"{tid}_{ts}.log"

        state["tasks"][tid] = {
            "status": "in_progress",
            "branch": t["branch"],
            "updated_at": _now_iso(),
            "log_file": str(log_path.relative_to(ROOT)),
        }
        save_state(state)

        codex_cmd = [codex_path, "exec", "--full-auto"]
        if args.model:
            codex_cmd.extend(["--model", args.model])
        codex_cmd.extend(extra_args)
        codex_cmd.append("-")

        with log_path.open("w", encoding="utf-8") as log_handle:
            log_handle.write(f"# Task {tid}: {t['title']}\n# Branch: {t['branch']}\n# Started: {_now_iso()}\n")
            rc = _run_and_log(codex_cmd, log_handle, stdin_text=prompt)
            if rc != 0:
                state["tasks"][tid].update({"status": "failed", "updated_at": _now_iso(), "error": f"codex exit {rc}"})
                save_state(state)
                print(
                    f"\n[FAILED] {tid} exited with {rc}. Log: {log_path}\n"
                    f"Resume after fixing: python pipelines/codex_roadmap.py --resume",
                    file=sys.stderr,
                )
                return rc

            cmds = list(t.get("verify_cmds", []))
            for opt_cmd in t.get("post_verify_cmds_if_exists", []):
                parts = _split_cmd(opt_cmd)
                if len(parts) >= 2 and (ROOT / parts[1]).exists():
                    cmds.append(opt_cmd)

            for vcmd in cmds:
                vrc = _run_and_log(_split_cmd(vcmd), log_handle)
                if vrc != 0:
                    state["tasks"][tid].update({
                        "status": "failed",
                        "updated_at": _now_iso(),
                        "error": f"verify failed ({vrc}): {vcmd}",
                    })
                    save_state(state)
                    print(
                        f"\n[VERIFY FAILED] {tid} failed on `{vcmd}` (exit {vrc}). Log: {log_path}\n"
                        f"Resume after fixing: python pipelines/codex_roadmap.py --resume",
                        file=sys.stderr,
                    )
                    return vrc

        commit_sha = ""
        if args.auto_commit and is_dirty():
            _git(["add", "-A"])
            commit_res = _git(["commit", "-m", f"codex({tid}): {t['title']}"])
            if commit_res.returncode != 0:
                print(f"[WARN] auto-commit skipped/failed: {commit_res.stderr.strip()}")
            else:
                commit_sha = _git(["rev-parse", "HEAD"]).stdout.strip()

        state["tasks"][tid].update({
            "status": "done",
            "updated_at": _now_iso(),
            "commit": commit_sha or _git(["rev-parse", "HEAD"]).stdout.strip(),
        })
        save_state(state)
        print(f"[DONE] {tid} verified successfully.")

    return 0


def run_selftest() -> int:
    """Deterministic self-test for manifest, specs, prompt extraction, and state persistence."""
    manifest = load_manifest()
    tasks = manifest["tasks"]
    if len(tasks) != 12:
        raise AssertionError(f"Expected 12 tasks, found {len(tasks)}")

    seen_ids: set[str] = set()
    for t in tasks:
        tid = t["id"]
        if tid in seen_ids:
            raise AssertionError(f"Duplicate task id: {tid}")
        seen_ids.add(tid)
        if not t["branch"].startswith("codex/"):
            raise AssertionError(f"Task {tid} branch must start with codex/: {t['branch']}")
        prompt = extract_prompt(t)
        if len(prompt) < 200:
            raise AssertionError(f"Extracted prompt for {tid} is unexpectedly short ({len(prompt)} chars)")
        for cmd in t.get("verify_cmds", []):
            parts = _split_cmd(cmd)
            if len(parts) < 2 or not (ROOT / parts[1]).exists():
                raise AssertionError(f"Missing verification script in {tid}: {cmd}")

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_state = Path(tmpdir) / "state.json"
        sample = {"tasks": {"w1-t1": {"status": "done", "commit": "abc1234"}}}
        save_state(sample, state_path=tmp_state)
        loaded = load_state(state_path=tmp_state)
        if loaded != sample:
            raise AssertionError("State persistence round-trip mismatch")

    print(f"codex_roadmap.py --selftest OK ({len(tasks)} tasks, 4 specs validated)")
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="MedKOS 1~4주차 Codex 연속 실행기")
    p.add_argument("--status", action="store_true", help="모든 태스크 진행 상태 출력")
    p.add_argument("--print-prompt", metavar="TASK_ID", help="특정 태스크의 조립된 프롬프트 출력")
    p.add_argument("--dry-run", action="store_true", help="실행 없이 매니페스트·프롬프트·검증 명령 확인")
    p.add_argument("--week", type=int, choices=[1, 2, 3, 4], help="특정 주차(1~4) 태스크 실행")
    p.add_argument("--task", metavar="TASK_ID", help="단일 태스크 실행 (예: w1-t1)")
    p.add_argument("--from", dest="from_id", metavar="TASK_ID", help="지정 태스크부터 끝까지 실행")
    p.add_argument("--all", action="store_true", help="1~4주차 전체 태스크 순차 실행")
    p.add_argument("--resume", action="store_true", help="완료되지 않은 태스크부터 이어서 실행")
    p.add_argument("--codex-bin", default="codex", help="Codex CLI 실행 파일 이름 또는 경로")
    p.add_argument("--model", default="", help="Codex CLI에 전달할 모델 이름")
    p.add_argument("--extra-args", default="", help="Codex CLI에 추가 전달할 인자 문자열")
    p.add_argument("--auto-commit", action="store_true", help="각 태스크 검증 통과 후 codex/* 브랜치에 자동 커밋")
    p.add_argument("--allow-dirty", action="store_true", help="작업 트리가 깨끗하지 않아도 브랜치 전환 허용")
    p.add_argument("--reset", metavar="TARGET", help="저장된 태스크 상태 초기화 (TASK_ID 또는 all)")
    p.add_argument("--selftest", action="store_true", help="러너 및 로드맵 정합성 자체 시험")
    return p


def main(argv: list[str] | None = None) -> int:
    _utf8_stdio()
    args = build_parser().parse_args(argv)

    if args.selftest:
        return run_selftest()

    manifest = load_manifest()
    tasks = manifest["tasks"]
    state = load_state()

    if args.reset:
        if args.reset == "all":
            state = {"tasks": {}}
        elif args.reset in {t["id"] for t in tasks}:
            state.get("tasks", {}).pop(args.reset, None)
        else:
            print(f"Unknown reset target: {args.reset}", file=sys.stderr)
            return 1
        save_state(state)
        print(f"Reset state for: {args.reset}")
        return 0

    if args.status:
        print_status(tasks, state)
        return 0

    if args.print_prompt:
        matched = [t for t in tasks if t["id"] == args.print_prompt]
        if not matched:
            print(f"Unknown task id: {args.print_prompt}", file=sys.stderr)
            return 1
        print(extract_prompt(matched[0]))
        return 0

    queue = select_tasks(
        tasks=tasks,
        state=state,
        week=args.week,
        task_id=args.task,
        from_id=args.from_id,
        run_all=args.all,
        resume=args.resume,
    )

    if args.dry_run:
        if not queue:
            queue = list(tasks)
        return dry_run_queue(queue, manifest.get("base_branch", "main"))

    return run_queue(queue, manifest, state, args)


if __name__ == "__main__":
    raise SystemExit(main())
