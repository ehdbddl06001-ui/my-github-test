#!/usr/bin/env python3
"""publish.py — 만든 자료를 **한 명령으로** 검증·재색인·병합·푸시한다(결정론).

왜 필요한가: '커밋 전 필수 순서'(CLAUDE.md)가 다섯 단계인데 루틴이 한 단계라도
빠뜨리면 조용히 어긋난다 — 번들을 안 만들면 홈페이지가 안 바뀌고, main 을 안 당기면
푸시가 막히고, PR 을 열어 두고 끝내면 그날 자료가 영영 main 에 안 올라간다
(2026-08-17 실측: 루틴이 만든 서브노트 생성기가 병합되지 않아 다음 날 루틴이 같은
파일을 처음부터 다시 만들었다).

기본 동작은 **main 직접 푸시**다. 대신 아무거나 못 올리게 경로를 검사한다:

  자동 병합 허용(content lane)  content/** · docs/** · notebooks/** ·
                                state/ailab_progress.json · .private 제외
  사람 검토 필요(code lane)     pipelines/** · .claude/** · CLAUDE.md ·
                                .github/** · schemas/** · 그 밖 전부

코드 레인이 섞여 있으면 **거부하고** 브랜치+PR 을 쓰라고 알린다. 매일 도는 루틴은
콘텐츠만 만들므로 늘 통과하고, 파이프라인을 고치는 작업은 사람이 보게 된다.

사용:
  python pipelines/publish.py -m "커밋 메시지"          # 검증→번들→main 푸시
  python pipelines/publish.py -m "..." --dry-run        # 무엇을 할지만
  python pipelines/publish.py -m "..." --branch claude/x  # 브랜치로(코드 변경용)
  python pipelines/publish.py --selftest
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# 콘텐츠 레인 — 결정론 파이프라인이 만들고 테스트가 지키는 산출물만.
CONTENT_PREFIXES = ("content/", "docs/", "notebooks/", "state/wrong_sync/", "state/learning_sync/")
CONTENT_FILES = ("state/ailab_progress.json",)

# 번들 재생성 순서(색인 → 각 뷰). 하나라도 빠지면 홈페이지가 낡는다.
BUNDLES = [
    "indexer.py", "export_search_web.py",
    "export_kmle_web.py", "export_usmle_web.py",
    "export_papers_web.py", "export_ailab_web.py", "export_ailab_basics_web.py", "export_research_web.py", "export_genomics_web.py", "export_imaging_web.py",
    "export_twin_cases_web.py", "export_structbio_web.py", "export_related_web.py", "export_constellation_web.py", "export_concepts_web.py", "export_evidence_audit.py", "export_knowledge_changes.py", "export_weak_web.py",
    "export_atlas_lesions.py",
]


def classify(paths: list[str]) -> tuple[list[str], list[str]]:
    """(콘텐츠 레인, 코드 레인) 으로 가른다."""
    content, code = [], []
    for p in paths:
        if p in CONTENT_FILES or p.startswith(CONTENT_PREFIXES):
            content.append(p)
        else:
            code.append(p)
    return content, code


def _run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)


def changed_paths() -> list[str]:
    """바뀐 파일 목록. `-uall` 이 없으면 새 폴더가 `content/kmle/2027/` 한 줄로 접혀, 새해 첫 세트의 문항이 린트를 그냥 지나간다.
    `core.quotepath=false` 가 없으면 한글 파일 이름이 `\\355\\225…` 로 나와 실제 경로와 맞지 않는다(2026-12-22)."""
    r = _run(["git", "-c", "core.quotepath=false", "status", "--porcelain", "-uall"])
    if r.returncode:
        raise SystemExit(f"git status 실패 — 게시를 멈춘다:\n{r.stderr}")
    out = []
    for ln in r.stdout.splitlines():
        p = ln[3:].strip()
        if " -> " in p:            # 이름 변경
            p = p.split(" -> ")[1]
        if p:
            out.append(p.strip('"'))
    return out


def commit_all(message: str) -> str:
    """전부 스테이징해 커밋한다. 성공하면 빈 문자열, 실패하면 이유.

    전에는 결과를 보지 않았다 — `.git/index.lock` 이 남아 있으면 커밋 없이 HEAD(= main)를 밀고 exit 0 으로 끝나
    「게시됐다」로 보였다(2026-12-18 실측). 자료가 조용히 빠지므로 실패는 반드시 멈춘다.
    """
    for cmd in (["git", "add", "-A"], ["git", "commit", "-q", "-m", message]):
        if cmd[1] == "commit" and _run(["git", "diff", "--cached", "--quiet"]).returncode == 0:
            print("  커밋할 차이가 없다(줄 끝만 다른 파일 등) — 새 커밋 없이 이어 간다")
            return ""
        r = _run(cmd)
        if r.returncode:
            why = (r.stderr or r.stdout or "").strip()
            hint = "\n  → 다른 git 프로세스가 없는지 보고 `.git/index.lock` 을 지운 뒤 다시 게시한다." if "index.lock" in why else ""
            return f"{' '.join(cmd[:2])} 실패(exit {r.returncode}):\n{why}{hint}"
    return ""


def run_bundles(quiet: bool = False) -> bool:
    """번들을 순서대로 다시 만든다. 하나라도 실패하면 멈추고 False."""
    for b in BUNDLES:
        if not (ROOT / "pipelines" / b).exists():
            continue
        r = _run([sys.executable, f"pipelines/{b}"])
        if r.returncode:
            print(f"  {b} 실패:\n{r.stdout}{r.stderr}")
            return False
        if not quiet:
            last = (r.stdout or "").strip().splitlines()
            print("  " + (last[-1] if last else b))
    return True


def push_refspec(branch: str) -> str:
    """항상 **지금 커밋한 HEAD** 를 대상 브랜치로 민다.

    로컬 브랜치명(`branch`)을 그대로 밀면 안 된다 — 루틴 컨테이너는 지정 작업
    브랜치를 체크아웃한 채 뜨고, 그때 로컬 `main` 은 클론 시점에 멈춰 있다.
    publish 는 HEAD(작업 브랜치)에 커밋하므로 `git push origin main` 은 그 낡은
    main 을 밀어 non-fast-forward 로 거절된다(2026-08-20 실측: 하루치 산출물이
    커밋됐는데도 푸시가 막혔다). `HEAD:<branch>` 로 밀면 체크아웃이 무엇이든
    방금 만든 커밋이 대상 브랜치로 간다.
    """
    return f"HEAD:{branch}"


def push_with_backoff(branch: str, dry: bool) -> bool:
    """네트워크 실패만 재시도한다(2·4·8·16초). 거절(non-fast-forward)은 즉시 실패."""
    refspec = push_refspec(branch)
    for i, wait in enumerate((2, 4, 8, 16, 0)):
        if dry:
            print(f"  [dry] git push -u origin {refspec}")
            return True
        r = _run(["git", "push", "-u", "origin", refspec])
        if r.returncode == 0:
            print(r.stderr.strip().splitlines()[-1] if r.stderr.strip() else "pushed")
            return True
        err = (r.stderr or "").lower()
        if "rejected" in err or "non-fast-forward" in err:
            print(f"  푸시 거절 — 먼저 main 을 병합해야 한다:\n{r.stderr}")
            return False
        if not wait:
            print(f"  푸시 실패:\n{r.stderr}")
            return False
        print(f"  푸시 실패({i + 1}회) — {wait}초 뒤 재시도")
        time.sleep(wait)
    return False


def question_paths(content: list[str]) -> list[str]:
    """문항(kmle/usmle) 경로만 추린다."""
    return [p for p in content
            if p.startswith("content/kmle/") or p.startswith("content/usmle/")]


def blocks_question_branch(content: list[str], code: list[str], branch: str,
                           allow_question_branch: bool) -> list[str]:
    """문항을 브랜치로 빼려는 시도인가? 막아야 할 문항 경로를 돌려준다(없으면 빈 리스트).

    문항 PR 은 병합이 늦으면 `next_id()` 가 그 문항을 못 본다(ID 는 저장된 content 에서
    계산한다) → 다음 날 루틴이 **같은 ID 를 재발급**한다. 2026-07~08 에 PR
    #32·#33·#35·#36·#38·#39 가 전부 `usmle-2026-0049~0054` 를 만들었고, 그 사이 main 이
    같은 ID 를 다른 문항으로 채워 6건 모두 병합 불가가 됐다(문항만 새 ID 로 이식해 구제).
    코드가 섞여 있으면 코드 레인 규칙(사람 검토)이 우선이므로 여기서는 막지 않는다.
    """
    if branch == "main" or code or allow_question_branch:
        return []
    return question_paths(content)


def publish(message: str, branch: str, dry: bool, allow_code: bool,
            allow_question_branch: bool = False) -> int:
    paths = changed_paths()
    if not paths:
        print("변경 없음 — 할 일 없음.")
        return 0
    content, code = classify(paths)
    print(f"변경 {len(paths)}건 — 콘텐츠 {len(content)} · 코드 {len(code)}")
    if code and branch == "main" and not allow_code:
        print("\n코드 레인이 섞여 있어 main 직접 푸시를 거부한다:")
        for p in code[:12]:
            print(f"  - {p}")
        if len(code) > 12:
            print(f"  … 외 {len(code) - 12}건")
        print("\n→ `--branch claude/<작업>` 으로 올리고 PR 을 연 뒤, 테스트를 확인하고"
              " **같은 세션에서 병합**한다. 열어 두고 끝내지 않는다.")
        return 2

    # 반대 방향 가드: 순수 문항을 브랜치로 빼는 것을 막는다(사유는 함수 주석).
    questions = blocks_question_branch(content, code, branch, allow_question_branch)
    if questions:
        print(f"\n문항({len(questions)}건)만 바뀌었는데 브랜치 '{branch}' 로 올리려 한다 — 거부한다:")
        for p in questions[:8]:
            print(f"  - {p}")
        if len(questions) > 8:
            print(f"  … 외 {len(questions) - 8}건")
        print("\n문항 PR 은 병합이 늦으면 next_id 가 같은 ID 를 재발급해 충돌을 만든다"
              "(2026-07~08 실측: PR 6건이 같은 usmle-2026-0049~0054 를 생성).")
        print("→ `--branch main`(기본값)으로 올려 즉시 홈페이지에 반영한다.")
        print("→ 정말 브랜치로 올려야 하면 `--allow-question-branch` 를 붙이고,"
              " **같은 세션에서 병합**한다.")
        return 2

    # 1) frontmatter 검증 — 실패하면 아무것도 하지 않는다
    r = _run([sys.executable, "pipelines/indexer.py", "--check"])
    print(" ", (r.stdout or r.stderr).strip().splitlines()[-1])
    if r.returncode:
        return 1

    # 1-a) 함정 계열 등록부(content/traps/)가 바뀌었으면 등록부와 표시한 문항을 함께 본다(2026-09-29).
    #      패턴 하나가 틀리면 그 계열로 쓴 문항이 모두 린터에서 막히므로 등록부 쪽에서 먼저 멈춘다.
    if any(p.startswith("content/traps/") for p in content):
        r = _run([sys.executable, "pipelines/traps.py", "check"])
        out = (r.stdout or r.stderr or "").strip().splitlines()
        print(" ", out[-1] if out else "traps.py check")
        if r.returncode:
            print("\n".join(out[-40:]))
            print("→ 함정 계열 등록부 오류 — 고친 뒤 다시 게시한다(`python pipelines/traps.py check`).")
            return 1

    # 1-b) 바뀐 KMLE·USMLE 문항의 형식 린트 — ERROR 면 멈춘다(2026-09-19~ design 누락·문항에 없는 정보 인용 등).
    #      WARN·REVIEW(내용 검토 신호)는 보고만 한다. 영상 카드는 빌더 조립기가 원천에서 검사하므로 여기서 빼고,
    #      지운 파일은 린트할 수 없으니 남아 있는 것만 넘긴다.
    qs = [p for p in question_paths(content) if p.endswith(".md") and (ROOT / p).exists()]
    if qs:
        r = _run([sys.executable, "pipelines/lint_questions.py", *qs])
        tail = [ln for ln in (r.stdout or "").splitlines() if ln.startswith("린트 완료")]
        print(" ", tail[-1] if tail else (r.stderr or "린트 결과 없음").strip()[:200])
        if r.returncode:
            print(r.stdout[-3000:])
            print("→ 문항 형식 ERROR — 고친 뒤 다시 게시한다(`python pipelines/lint_questions.py <파일>`).")
            return 1

    # 2) 색인 + 번들 재생성
    if not run_bundles():
        return 1

    # 3) main 동기화(충돌 예방) — 병합으로 남의 content 가 들어오면 2단계를 다시 돈다
    f = _run(["git", "fetch", "origin", "main"])
    if f.returncode:
        print(f"  [WARN] git fetch 실패 — 마지막으로 받은 origin/main 과 병합한다:\n{(f.stderr or '').strip()}")
    if not dry:
        why = commit_all(message)
        if why:
            print(f"  커밋하지 못했다 — 푸시하지 않는다.\n  {why}")
            return 1
        committed = _run(["git", "rev-parse", "HEAD"]).stdout.strip()   # 커밋 **뒤** 의 HEAD — 앞의 것과 견주면 늘 달라 번들을 두 번 만들었다
        m = _run(["git", "merge", "origin/main", "--no-edit"])
        if m.returncode:
            print(f"  병합 충돌 — 사람이 풀어야 한다:\n{m.stdout}{m.stderr}")
            return 1
        if _run(["git", "rev-parse", "HEAD"]).stdout.strip() != committed:   # main 에서 남의 자료가 들어왔을 때만 — 번들이 낡아 있다
            print("  main 의 새 자료를 병합했다 — 번들을 다시 만든다")
            if not run_bundles(quiet=True):
                return 1
            if changed_paths():
                why = commit_all(f"{message} (번들 재생성)")
                if why:
                    print(f"  번들 재생성분을 커밋하지 못했다 — 푸시하지 않는다.\n  {why}")
                    return 1
    else:
        print(f"  [dry] git add -A && git commit -m {message!r} && git merge origin/main")

    # 4) 푸시
    return 0 if push_with_backoff(branch, dry) else 1


def selftest() -> int:
    content, code = classify([
        "content/kmle/2026/kmle-2026-0096.md",
        "docs/search-index.js", "state/ailab_progress.json",
        "pipelines/build_books.py", "CLAUDE.md", ".claude/skills/x/SKILL.md",
    ])
    assert content == ["content/kmle/2026/kmle-2026-0096.md",
                       "docs/search-index.js", "state/ailab_progress.json"], content
    assert code == ["pipelines/build_books.py", "CLAUDE.md",
                    ".claude/skills/x/SKILL.md"], code
    # 비공개 렌더는 애초에 gitignore 라 목록에 안 뜨지만, 뜨더라도 코드 레인으로 막힌다
    assert classify([".private/anatomy/render/x.png"])[1], "비공개 경로가 콘텐츠로 샜다"

    # 문항을 브랜치로 빼려는 시도는 거부돼야 한다(ID 재발급 사고 방지).
    # 2026-07~08: 문항 PR 6건이 병합되지 않아 usmle-2026-0049~0054 가 다섯 번 재발급됐다.
    q = ["content/usmle/usmle-2026-0049.md", "docs/questions_usmle.js"]
    assert blocks_question_branch(q, [], "claude/x", False) == \
        ["content/usmle/usmle-2026-0049.md"], "문항의 브랜치 발행을 막지 못했다"
    assert blocks_question_branch(q, [], "main", False) == [], "main 푸시를 막았다"
    assert blocks_question_branch(q, [], "claude/x", True) == [], \
        "명시 허용(--allow-question-branch)까지 막았다"
    assert blocks_question_branch(q, ["pipelines/x.py"], "claude/x", False) == [], \
        "코드가 섞이면 코드 레인 규칙이 우선이어야 한다"
    assert blocks_question_branch(["content/papers/2026/x.md"], [], "claude/x", False) == [], \
        "논문 카드의 브랜치 발행까지 막았다"
    assert blocks_question_branch(["content/kmle/2026/k.md"], [], "claude/x", False) == \
        ["content/kmle/2026/k.md"], "KMLE 도 동일하게 막혀야 한다"
    # 푸시는 로컬 브랜치명이 아니라 HEAD 를 대상 브랜치로 밀어야 한다(2026-08-20).
    # 루틴 컨테이너는 작업 브랜치를 체크아웃한 채 뜨므로 로컬 main 이 낡아 있다.
    assert push_refspec("main") == "HEAD:main", "낡은 로컬 main 을 밀 위험이 남아 있다"
    assert push_refspec("claude/x") == "HEAD:claude/x", "브랜치 발행 refspec 이 틀렸다"

    # 실제 git 저장소에서: 새 폴더 안 문항이 낱낱이 잡히고, 잠금이 남아 있으면 커밋 실패를 알린다(2026-12-22).
    global ROOT
    keep, tmp = ROOT, tempfile.mkdtemp(prefix="medkos-publish-")
    try:
        ROOT = Path(tmp)
        for cmd in (["git", "init", "-q"], ["git", "config", "user.email", "selftest@example.invalid"],
                    ["git", "config", "user.name", "selftest"]):
            assert _run(cmd).returncode == 0, cmd
        new = ROOT / "content" / "kmle" / "2027" / "kmle-2027-0001.md"
        new.parent.mkdir(parents=True)
        new.write_text("x", encoding="utf-8")
        (ROOT / "docs").mkdir()
        (ROOT / "docs" / "한글 이름.md").write_text("x", encoding="utf-8")
        got = changed_paths()
        assert "content/kmle/2027/kmle-2027-0001.md" in got, f"새해 폴더가 접혀 문항 린트를 건너뛴다: {got}"
        assert "docs/한글 이름.md" in got, f"한글 경로가 깨졌다: {got}"
        lock = ROOT / ".git" / "index.lock"
        lock.write_text("", encoding="utf-8")
        assert "index.lock" in commit_all("잠긴 상태"), "잠금이 남았는데 커밋 실패를 알리지 않았다"
        lock.unlink()
        assert commit_all("첫 커밋") == "" and changed_paths() == [], "정상 커밋이 실패했다"
    finally:
        ROOT = keep
        shutil.rmtree(tmp, ignore_errors=True)

    print("[ OK ] publish selftest")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("-m", "--message", help="커밋 메시지")
    ap.add_argument("--branch", default="main")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--allow-code", action="store_true",
                    help="코드 레인 변경도 main 에 직접 푸시(사람이 확인했을 때만)")
    ap.add_argument("--allow-question-branch", action="store_true",
                    help="문항(kmle/usmle)을 브랜치로 올린다 — PR 을 같은 세션에서 병합할 때만")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if not a.message:
        print("-m '커밋 메시지' 가 필요하다 (또는 --selftest)")
        return 2
    return publish(a.message, a.branch, a.dry_run, a.allow_code,
                   a.allow_question_branch)


if __name__ == "__main__":
    sys.exit(main())
