"""learning_export.py — 답 사건을 **연구용 표(CSV, 행 = 답 하나)** 로 낸다(결정론, 읽기 전용, 2026-12-11).

학습 기록(state/learning_sync/events.json — 사용자 데이터)은 덧붙이기만 하는 사건 목록이라 분석 도구로 바로 읽기 어렵다.
이 스크립트가 답 사건(kind "answer")만 골라 문항 메타(frontmatter)를 붙여 평평한 표로 만든다. 저장소에는 결과를 두지 않는다
— `--out` 으로 저장소 밖(또는 .gitignore 된 곳)에 쓴다. 기록을 고치거나 지우지 않는다.

열(순서 그대로)
  eid              사건 id(기기-시각-난수). 행의 고유 키
  t                채점 시각(UTC ISO 8601)
  day              KST 날짜(YYYY-MM-DD)
  device_kind      기기 종류 pc · android · ios · web(사건 device 의 앞마디)
  qid              문항 id. 변형은 <정리본 id>#v<n>
  exam             kmle · usmle · imaging(변형은 빈칸 — 앱이 남기지 않는다)
  subject          과목 영어 표준 이름(앱 subjCanon 과 같은 규칙 — 영상 카드는 kmle_topic · 한국어 과목은 weak_weights.yaml imaging_topics).
                   변형은 같은 학습 목표(objective)를 가진 문항의 과목
  target           design.target(판단 종류 — 진단 · 치료 · 다음 처치 …). 없으면 빈칸
  steps            design.steps(판단 단계 수). 없으면 빈칸
  difficulty       frontmatter difficulty(1~5, 모델이 매긴 값)
  track            weak · base(두 칸 학습의 칸 — 다시 풀기 · 복습에는 없다)
  mode             deck(덱에서 푼 문항) · variant(변형)
  attempt          그 문항의 몇 번째 풀이(1부터, 이 표 안의 시간순)
  first            첫 풀이면 1
  ok               맞으면 1, 틀리면 0
  chosen · correct 고른 보기 · 그때의 정답 글자(A~E)
  ms               풀이 시간(밀리초, 화면이 보인 동안만 — 2026-12-11 부터. 그 전 기록은 빈칸)
  ms_capped        ms 가 상한(10분)에서 잘렸으면 1
  conf             확신도 3 확신 · 2 반반 · 1 찍음(고르지 않았으면 빈칸 — 선택 입력)
  days_since_prev  같은 문항의 직전 풀이로부터 지난 날 수(KST 날짜 차, 첫 풀이는 빈칸)
  objective        학습 목표(정리본 id) — 푼 순간의 값, 없으면 지금 문항 frontmatter 의 값
  qver             푼 문항의 판(qver — 앱이 번들 qversion 을 적는다)

주의(분석할 때): 학습자는 한 명이고 문항은 대개 한 번 푼다 — 문항 하나의 정답률을 통계로 읽지 않는다(item_stats.py 의 20문항 규칙).
문항은 모델이 썼고 대부분 review_status unreviewed 다. ms 는 기기 · 화면 크기 · 해설을 미리 본 여부와 섞여 있다.

  python pipelines/learning_export.py --out C:/tmp/answers.csv
  python pipelines/learning_export.py --out answers.csv --events extra.json   # 다른 기록 파일을 합쳐서(eid 합집합)
"""
from __future__ import annotations

import argparse
import csv
import sys
from datetime import datetime
from pathlib import Path

import learning_log as ll

COLUMNS = ["eid", "t", "day", "device_kind", "qid", "exam", "subject", "target", "steps", "difficulty", "track", "mode",
           "attempt", "first", "ok", "chosen", "correct", "ms", "ms_capped", "conf", "days_since_prev", "objective", "qver"]
# 영어 이름끼리의 별칭 — docs/app.js SUBJ_ALIAS 의 영어 항목과 같다
EN_ALIAS = {"Hematology-Oncology": "Hematology", "Obstetrics and Gynecology": "Obstetrics & Gynecology", "Surgery": "General Surgery"}


def subject_of(m: dict) -> str:
    """frontmatter → 과목 영어 표준 이름(app.js subjCanonRaw 와 같은 규칙)."""
    kt = str(m.get("kmle_topic") or "")
    if kt and kt != "Other":
        return kt
    t = str(m.get("topic") or "")
    if t and not t.isascii():
        import weak_track
        return weak_track.imaging_topic(t)
    return EN_ALIAS.get(t, t) or "Other"


def _days_between(a: str, b: str) -> int | str:
    try:
        return (datetime.strptime(b, "%Y-%m-%d") - datetime.strptime(a, "%Y-%m-%d")).days
    except ValueError:
        return ""


def rows(events: list[dict], questions: dict[str, dict]) -> list[dict]:
    """questions: {qid: frontmatter(+path)} — concepts.load_questions() 모양. 시험은 작은 사전을 넘긴다."""
    by_obj: dict[str, str] = {}
    for qid, m in sorted(questions.items()):
        if m.get("objective") and str(m["objective"]) not in by_obj:
            by_obj[str(m["objective"])] = subject_of(m)
    seen: set[str] = set()
    answers = []
    for e in sorted(events, key=lambda e: (str(e.get("t", "")), str(e.get("eid", "")))):
        if e.get("kind") != "answer" or not e.get("qid") or e.get("eid") in seen:
            continue
        seen.add(e.get("eid"))
        answers.append(e)
    count: dict[str, int] = {}
    prev_day: dict[str, str] = {}
    out = []
    for e in answers:
        qid = str(e["qid"])
        m = questions.get(qid) or {}
        d = m.get("design") if isinstance(m.get("design"), dict) else {}
        day = e.get("day") or ll.kst_day(e.get("t", ""))
        count[qid] = count.get(qid, 0) + 1
        objective = e.get("objective") or m.get("objective") or (qid.split("#", 1)[0] if "#" in qid else "")
        subj = subject_of(m) if m else (by_obj.get(str(objective), "") if objective else "")
        ms = e.get("ms")
        conf = ll.conf_of(e)
        out.append({
            "eid": e.get("eid", ""), "t": e.get("t", ""), "day": day,
            "device_kind": str(e.get("device") or "").split("-", 1)[0],
            "qid": qid, "exam": e.get("exam", "") or "", "subject": subj,
            "target": d.get("target", "") or "", "steps": d.get("steps", "") or "", "difficulty": m.get("difficulty", "") or "",
            "track": e.get("track", "") or "", "mode": e.get("mode", "") or "deck",
            "attempt": count[qid], "first": 1 if count[qid] == 1 else 0, "ok": 1 if e.get("ok") else 0,
            "chosen": e.get("chosen", "") or "", "correct": e.get("correct", "") or "",
            "ms": int(ms) if isinstance(ms, (int, float)) and not isinstance(ms, bool) and ms >= 0 else "",
            "ms_capped": 1 if e.get("msCapped") else "",
            "conf": conf or "",
            "days_since_prev": _days_between(prev_day[qid], day) if qid in prev_day else "",
            "objective": objective or "", "qver": e.get("qver", "") or "",
        })
        prev_day[qid] = day
    return out


def write_csv(path: Path, table: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=COLUMNS)
        w.writeheader()
        for r in table:
            w.writerow(r)


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--out", required=True, help="CSV 경로(저장소에 커밋하지 않는다)")
    ap.add_argument("--events", action="append", default=[], help="더 합칠 학습 기록 파일(여러 번 가능)")
    ap.add_argument("--no-sync", action="store_true", help="state/learning_sync/events.json 을 읽지 않는다(--events 만)")
    a = ap.parse_args(argv)
    base = [] if a.no_sync else ll.read_events(ll.SYNC_FILE)
    events, _ = ll.merge(base, *[ll.read_events(Path(p)) for p in a.events])
    from concepts import load_questions
    table = rows(events, load_questions())
    write_csv(Path(a.out), table)
    n_ms = sum(1 for r in table if r["ms"] != "")
    n_conf = sum(1 for r in table if r["conf"] != "")
    print(f"답 {len(table)}행 → {a.out} (풀이 시간 있는 행 {n_ms} · 확신도 있는 행 {n_conf})")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
