"""question_reports.py — 앱에서 남긴 **문항 오류 신고** 목록(결정론, 읽기 전용, 2026-12-11).

문항 3,400여 개는 모두 모델이 썼고 `review_status: unreviewed` 다. 풀다가 「정답이 이상하다」를 남길 길이 없었으므로
채점 뒤 화면에 「이 문항이 이상하다(신고)」를 두었다(docs/learn.js reportHtml). 사건은 서버가 받는 종류 그대로:

  {kind: "flag", flag: "suspect", on: true,  why: answer|options|explanation|typo|other, note?: "≤200자", qid, qver, exam}
  {kind: "flag", flag: "suspect", on: false, qid, qver, exam}          ← 신고 취소(사건을 고치거나 지우지 않는다)

신고는 **학습 상태에 영향을 주지 않는다**(learning_log.states · learn.js states 가 통째로 뺀다).

열린 신고 = 그 문항의 마지막 신고 사건이 on:true 이고
  ① 신고한 판(qver)보다 지금 판(frontmatter `version`)이 올라가지 않았고
  ② 지금 `review_status` 가 `reviewed` 가 아니다.
닫힘 이유: 취소 · 판 올라감(고침) · 검토 완료. 원본 파일을 못 찾은 신고(옛 번들 문항 등)는 열린 채 `missing` 으로 둔다
— 사라졌다고 닫아 버리면 못 본 신고가 조용히 묻힌다.
판(qver)은 앱이 번들의 `qversion`(concepts.learning_fields — frontmatter `version`, 1 이면 생략)을 그대로 적는다.
변형 문항(`<정리본 id>#v1`)은 정리본 파일과 그 `version` 으로 본다.

처리 규칙은 `/gen-kmle` 「신고 처리」(해리슨 22판 · 지침 대조 → 고치면 판을 올린다 → 근거 없이 정답을 바꾸지 않는다).

  python pipelines/question_reports.py            # 열린 신고
  python pipelines/question_reports.py --all      # 닫힌 것까지
  python pipelines/question_reports.py --json
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import learning_log as ll
from frontmatter import split_frontmatter

ROOT = Path(__file__).resolve().parent.parent
QUESTION_DIRS = [ROOT / "content" / d for d in ("kmle", "usmle", "imaging")]
CONCEPT_DIR = ROOT / "content" / "concepts"


def _find(qid: str) -> Path | None:
    """문항 파일(<id>.md). 변형(<정리본>#v1)은 정리본 파일."""
    if "#" in qid:
        cid = qid.split("#", 1)[0]
        hits = sorted(CONCEPT_DIR.rglob(f"{cid}.md")) if CONCEPT_DIR.exists() else []
        return hits[0] if hits else None
    for base in QUESTION_DIRS:
        if base.exists():
            for p in base.rglob(f"{qid}.md"):
                return p
    return None


def _meta(p: Path) -> dict:
    try:
        meta, _ = split_frontmatter(p.read_text(encoding="utf-8"))
        return meta if isinstance(meta, dict) else {}
    except (OSError, ValueError):
        return {}


def _int(v, default: int = 1) -> int:
    try:
        return int(v)
    except (TypeError, ValueError):
        return default


def latest_reports(events: list[dict]) -> dict[str, dict]:
    """{qid: 그 문항의 마지막 신고 사건} — (t, eid) 순서로 마지막 것."""
    out: dict[str, dict] = {}
    for e in sorted(events, key=lambda e: (str(e.get("t", "")), str(e.get("eid", "")))):
        if e.get("kind") == "flag" and e.get("flag") == ll.SUSPECT and e.get("qid"):
            out[str(e["qid"])] = e
    return out


def build(events: list[dict], find=_find, meta_of=_meta) -> list[dict]:
    """신고마다 한 줄. find · meta_of 는 시험이 갈아 끼운다(실제 콘텐츠를 읽지 않게)."""
    answers: dict[str, list[dict]] = {}
    for e in sorted(events, key=lambda e: (str(e.get("t", "")), str(e.get("eid", "")))):
        if e.get("kind") == "answer" and e.get("qid"):
            answers.setdefault(str(e["qid"]), []).append(e)
    rows = []
    for qid, e in sorted(latest_reports(events).items(), key=lambda kv: (str(kv[1].get("t", "")), kv[0])):
        p = find(qid)
        m = meta_of(p) if p else {}
        qver = _int(e.get("qver"), 1)
        ver = _int(m.get("version"), 1) if p else None
        rs = str(m.get("review_status") or "unreviewed") if p else None
        if not e.get("on"):
            status, why_closed = "closed", "취소"
        elif p and ver is not None and ver > qver:
            status, why_closed = "closed", f"판 올라감 v{qver}→v{ver}"
        elif p and rs == "reviewed":
            status, why_closed = "closed", "검토 완료(reviewed)"
        else:
            status, why_closed = "open", ""
        # 신고 사건의 종류 · 메모는 마지막 on:true 사건 것(취소 사건에는 없다)
        on_ev = e
        if not e.get("on"):
            prev = [x for x in events if x.get("kind") == "flag" and x.get("flag") == ll.SUSPECT and x.get("qid") == qid and x.get("on")]
            on_ev = max(prev, key=lambda x: (str(x.get("t", "")), str(x.get("eid", "")))) if prev else e
        mine = [{"day": a.get("day") or ll.kst_day(a.get("t", "")), "chosen": a.get("chosen", ""), "correct": a.get("correct", ""),
                 "ok": bool(a.get("ok")), "qver": _int(a.get("qver"), 1)} for a in answers.get(qid, [])]
        rows.append({
            "qid": qid, "status": status, "closed_because": why_closed,
            "why": str(on_ev.get("why") or ""), "why_label": ll.REPORT_WHY.get(str(on_ev.get("why") or ""), str(on_ev.get("why") or "")),
            "note": str(on_ev.get("note") or ""), "day": on_ev.get("day") or ll.kst_day(on_ev.get("t", "")),
            "exam": str(on_ev.get("exam") or ""), "qver": qver, "version_now": ver, "review_status": rs,
            "path": str(p.relative_to(ROOT)).replace("\\", "/") if p and p.is_relative_to(ROOT) else (str(p) if p else ""),
            "missing": p is None,
            "answer_now": str(m.get("answer") or "") if p and "#" not in qid else "",
            "my_answers": mine,
        })
    return rows


def open_count(events: list[dict] | None = None) -> int:
    """concept_queue.py 기본 출력의 건수 한 줄용."""
    evs = events if events is not None else ll.read_events(ll.SYNC_FILE)
    return sum(1 for r in build(evs) if r["status"] == "open")


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--events", help="학습 기록 파일(기본 state/learning_sync/events.json)")
    ap.add_argument("--all", action="store_true", help="닫힌 신고까지")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args(argv)
    events = ll.read_events(Path(a.events) if a.events else ll.SYNC_FILE)
    rows = build(events)
    shown = rows if a.all else [r for r in rows if r["status"] == "open"]
    if a.json:
        print(json.dumps(shown, ensure_ascii=False, indent=1))
        return 0
    n_open = sum(1 for r in rows if r["status"] == "open")
    print(f"문항 오류 신고 — 열림 {n_open}건 · 닫힘 {len(rows) - n_open}건 (처리 규칙: /gen-kmle 「신고 처리」)")
    for r in shown:
        last = r["my_answers"][-1] if r["my_answers"] else None
        mine = f"내 답 {last['chosen']} / 그때 정답 {last['correct']}" if last else "푼 기록 없음"
        now = f" · 지금 정답 {r['answer_now']}" if r["answer_now"] else ""
        state = "열림" if r["status"] == "open" else f"닫힘({r['closed_because']})"
        print(f"  [suspect] {r['qid']}  {state} · {r['why_label']}" + (f" 「{r['note']}」" if r["note"] else "")
              + f" · {r['day']} · v{r['qver']}" + (f"(지금 v{r['version_now']})" if r["version_now"] else "")
              + f" · {mine}{now} · " + (r["path"] or "원본 파일 없음"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
