"""item_stats.py — 내 풀이 기록으로 문항 난이도·판단 단계·평가 목표를 **묶음 단위로** 보정한다(결정론, 읽기 전용).

2026-09-23 사용자 채택 — 「데이터가 쌓이면 선지와 난이도를 보정한다」.

학습자는 한 명이고 한 문항은 대개 한 번 푼다. 그래서 **문항 하나의 정답률·변별도는 계산하지 않는다**(한 번의 맞고
틀림은 통계가 아니다). 대신
  1. 묶음 정답률 — 첫 풀이만(변형·다시 풀기 제외) 난이도 라벨·판단 단계(design.steps)·평가 목표·시험별로 센다.
     라벨이 실제 정답률을 가르는지(난이도가 높을수록 정답률이 낮은지) 묶음이 충분히 클 때만(MIN_GROUP) 판정한다.
  2. 약한 곳 — 정답률이 낮은 평가 목표·판단 단계. 문항 생성 루틴이 그날 세트의 비중을 정할 때 참고한다
     (구성 목표 question_design.mix_report 는 그대로 지킨다).
  3. 선지 보정 — 내가 고른 오답 보기에 문항의 distractors 설명이 없는 것(concept_queue [dist] 와 같은 기준)과,
     「해설이 이해되지 않았다」 표시가 붙은 문항(해설 손질 대상).
  4. 찍어서 맞힘 — 「찍었다」 표시가 붙은 정답(정답률을 부풀린다 — 따로 센다).
  5. [conf] 보정(2026-12-11) — 답 사건의 확신도(conf 3 확신 · 2 반반 · 1 찍음)마다 정답률. 칸마다 20문항 규칙.
  6. [pace] 속도(2026-12-11) — 답 사건의 풀이 시간(ms)을 종목마다. 앱 「📊 학습·약점 분석」 카드와 같은 계산(analytics.js).
출력은 사람이 읽는 표와 --json. 아무것도 쓰지 않는다(상태는 기록에서 늘 다시 계산).

  python pipelines/item_stats.py              # 표
  python pipelines/item_stats.py --brief      # 루틴용 세 줄 요약
  python pipelines/item_stats.py --json
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import learning_log as ll
from concepts import load_questions

MIN_GROUP = 20        # 이보다 적은 묶음은 정답률을 보여 주되 판정하지 않는다
GAP = 0.10            # 인접 난이도 묶음의 정답률이 이만큼 뒤집히면 「라벨이 가르지 못한다」


def first_attempts(events: list[dict]) -> dict[str, dict]:
    """{문항id: 첫 풀이 사건} — 변형(mode variant)은 빼고 덱에서 처음 푼 것만."""
    out: dict[str, dict] = {}
    for e in sorted(events, key=lambda e: (str(e.get("t", "")), e.get("eid", ""))):
        if e.get("kind") == "answer" and e.get("mode") != "variant" and e.get("qid") and e["qid"] not in out:
            out[e["qid"]] = e
    return out


def _group(rows: list[tuple[str, bool]]) -> dict[str, dict]:
    g: dict[str, dict] = {}
    for k, ok in rows:
        r = g.setdefault(k, {"n": 0, "ok": 0})
        r["n"] += 1
        r["ok"] += int(ok)
    for r in g.values():
        r["acc"] = round(r["ok"] / r["n"], 3) if r["n"] else None
    return g


def inversions(g: dict[str, dict], order: list[str]) -> list[str]:
    """order 순서(쉬움 → 어려움)로 인접 묶음이 둘 다 MIN_GROUP 이상인데 어려운 쪽 정답률이 GAP 이상 높으면."""
    out = []
    keys = [k for k in order if k in g and g[k]["n"] >= MIN_GROUP]
    for a, b in zip(keys, keys[1:]):
        if g[b]["acc"] - g[a]["acc"] >= GAP:
            out.append(f"{b} 의 정답률({g[b]['acc']:.0%}, n={g[b]['n']})이 {a}({g[a]['acc']:.0%}, n={g[a]['n']})보다 높다")
    return out


PACE_EXAMS = (("kmle", "KMLE"), ("usmle", "USMLE"), ("imaging", "영상"))


def _answers(events: list[dict]) -> list[dict]:
    """답 사건만 · 같은 답(문항 + 시각)은 한 번 · 시간순 — docs/analytics.js sigAnswers 와 같다."""
    seen: set[str] = set()
    out = []
    for e in events:
        if not isinstance(e, dict) or e.get("kind") != "answer" or not e.get("qid"):
            continue
        k = f"{e['qid']}|{e['t']}" if e.get("t") else (f"eid|{e['eid']}" if e.get("eid") else "")
        if k:
            if k in seen:
                continue
            seen.add(k)
        out.append(e)
    return sorted(out, key=lambda e: (str(e.get("t") or ""), str(e.get("eid") or "")))


def _jsround(x: float) -> int:
    """JS Math.round 와 같은 반올림(파이썬 round 는 .5 에서 짝수로 간다 — 앱과 숫자가 갈리지 않게)."""
    return math.floor(x + 0.5)


def _rate(ok: int, n: int) -> float | None:
    return _jsround(ok * 1000 / n) / 1000 if n else None


def _median(xs: list[float]) -> float | None:
    if not xs:
        return None
    s = sorted(xs)
    m = len(s) // 2
    return s[m] if len(s) % 2 else (s[m - 1] + s[m]) / 2


def _sec(ms: float | None) -> float | None:
    return None if ms is None else _jsround(ms / 100) / 10


def conf_stats(events: list[dict]) -> dict:
    """[conf] 보정 — 확신도(3 확신 · 2 반반 · 1 찍음)마다 답 수 · 정답률. 칸마다 MIN_GROUP 미만이면 정답률 None(판정 보류).
    다시 풀기 · 변형도 센다(그때마다의 판단). analytics.js calibrationStats 와 같은 규칙."""
    rows = {c: {"conf": c, "n": 0, "ok": 0} for c in (3, 2, 1)}
    none = 0
    for e in _answers(events):
        c = ll.conf_of(e)
        if not c:
            none += 1
            continue
        rows[c]["n"] += 1
        rows[c]["ok"] += int(bool(e.get("ok")))
    out = []
    for c in (3, 2, 1):
        r = rows[c]
        r["enough"] = r["n"] >= MIN_GROUP
        r["acc"] = _rate(r["ok"], r["n"]) if r["enough"] else None
        out.append(r)
    return {"rows": out, "none": none, "min": MIN_GROUP}


def pace_stats(events: list[dict]) -> list[dict]:
    """[pace] 속도 — 종목마다 풀이 시간(ms, 화면이 보인 동안만) 중앙값 · 맞힘/틀림 중앙값 · 빠른 오답(중앙값의 절반 이하) ·
    느린 오답(두 배 이상). 상한(msCapped)은 중앙값에서 빼고 따로 센다. 종목마다 MIN_GROUP 미만이면 판정 보류(None).
    analytics.js paceStats 와 같은 규칙."""
    by = {ex: {"all": [], "ok": [], "bad": [], "capped": 0} for ex, _ in PACE_EXAMS}
    for e in _answers(events):
        b = by.get(e.get("exam"))
        ms = e.get("ms")
        if b is None or not isinstance(ms, (int, float)) or isinstance(ms, bool) or ms < 0:
            continue
        if e.get("msCapped"):
            b["capped"] += 1
            continue
        b["all"].append(ms)
        (b["ok"] if e.get("ok") else b["bad"]).append(ms)
    out = []
    for ex, label in PACE_EXAMS:
        b = by[ex]
        n = len(b["all"])
        enough = n >= MIN_GROUP
        med = _median(b["all"])
        out.append({
            "exam": ex, "label": label, "n": n, "capped": b["capped"], "wrong": len(b["bad"]), "enough": enough,
            "medianSec": _sec(med) if enough else None,
            "okSec": _sec(_median(b["ok"])) if enough else None,
            "wrongSec": _sec(_median(b["bad"])) if enough else None,
            "fastWrong": sum(1 for x in b["bad"] if x <= med / 2) if enough else None,
            "slowWrong": sum(1 for x in b["bad"] if x >= med * 2) if enough else None,
        })
    return out


def build(events: list[dict], questions: dict[str, dict]) -> dict:
    first = first_attempts(events)
    rows = {"difficulty": [], "steps": [], "target": [], "exam": []}
    guessed_ok = 0
    flags: dict[str, set[str]] = {}
    for e in events:
        if e.get("kind") == "flag" and e.get("on") and e.get("qid"):
            flags.setdefault(str(e.get("flag")), set()).add(e["qid"])
    for qid, e in first.items():
        q = questions.get(qid) or {}
        d = q.get("design") if isinstance(q.get("design"), dict) else {}
        ok = bool(e.get("ok"))
        rows["difficulty"].append((f"난이도 {q.get('difficulty', '?')}", ok))
        rows["steps"].append((f"{d['steps']}단계" if d.get("steps") else "단계 없음", ok))
        rows["target"].append((str(d.get("target") or "목표 없음"), ok))
        rows["exam"].append((str(e.get("exam") or q.get("type") or "?"), ok))
        if ok and (qid in flags.get("guessed", set()) or ll.conf_of(e) == 1):   # 「찍었다」 표시 또는 확신도 「찍음」
            guessed_ok += 1
    groups = {k: _group(v) for k, v in rows.items()}
    inv = (inversions(groups["difficulty"], [f"난이도 {i}" for i in range(1, 6)])
           + inversions(groups["steps"], [f"{i}단계" for i in range(1, 5)]))
    weak = sorted(((k, r) for k, r in groups["target"].items() if r["n"] >= 5 and k != "목표 없음"),
                  key=lambda x: x[1]["acc"])[:3]
    n = len(first)
    return {
        "first_attempts": n,
        "accuracy": round(sum(int(bool(e.get("ok"))) for e in first.values()) / n, 3) if n else None,
        "groups": groups,
        "label_inversions": inv,
        "weak_targets": [{"target": k, **r} for k, r in weak],
        "guessed_correct": guessed_ok,
        "not_understood": sorted(flags.get("not_understood", set())),
        "conf": conf_stats(events),
        "pace": pace_stats(events),
        "min_group": MIN_GROUP,
    }


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--events", help="학습 기록 파일(기본 state/learning_sync/events.json)")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--brief", action="store_true", help="루틴용 요약 세 줄")
    a = ap.parse_args(argv)
    events = ll.read_events(Path(a.events) if a.events else ll.SYNC_FILE)
    r = build(events, load_questions())
    if a.json:
        print(json.dumps(r, ensure_ascii=False, indent=1))
        return 0
    n = r["first_attempts"]
    acc = f"{r['accuracy']:.0%}" if r["accuracy"] is not None else "-"
    if a.brief:
        weak = ", ".join(f"{w['target']} {w['acc']:.0%}(n={w['n']})" for w in r["weak_targets"]) or "판단할 만큼 쌓이지 않음"
        print(f"첫 풀이 {n}문항 · 정답률 {acc} · 찍어서 맞힘 {r['guessed_correct']}")
        print(f"약한 평가 목표: {weak}")
        print("난이도 라벨: " + ("; ".join(r["label_inversions"]) if r["label_inversions"]
                              else f"뒤집힘 없음(묶음 {MIN_GROUP}문항 이상만 판정)"))
        return 0
    print(f"첫 풀이 {n}문항 · 정답률 {acc} · 「찍었다」 표시한 정답 {r['guessed_correct']}")
    print(f"(학습자 1명 — 문항 하나의 정답률·변별도는 계산하지 않는다. 묶음 {MIN_GROUP}문항 이상에서만 판정)")
    for name, g in r["groups"].items():
        print(f"\n[{name}]")
        for k, v in sorted(g.items()):
            mark = "" if v["n"] >= MIN_GROUP else "  (판정 보류)"
            print(f"  {k:<12} n={v['n']:>4}  정답률 {v['acc']:.0%}{mark}")
    print("\n[conf] 확신도별 정답률(보정 — 확신도를 고른 답만, 다시 풀기 · 변형 포함)")
    for row in r["conf"]["rows"]:
        name = ll.CONF[row["conf"]]
        acc = f"정답률 {row['acc']:.0%}" if row["enough"] else "(판정 보류)"
        print(f"  {name:<4} n={row['n']:>4}  {acc}")
    print(f"  확신도 없이 푼 답 {r['conf']['none']}개(세지 않음)")
    print("\n[pace] 풀이 시간(화면이 보인 동안만 · 상한 넘김은 중앙값에서 뺀다)")
    for p in r["pace"]:
        if p["enough"]:
            print(f"  {p['label']:<6} n={p['n']:>4}  중앙값 {p['medianSec']}초 · 맞힘 {p['okSec']}초 · 틀림 {p['wrongSec']}초 · "
                  f"빠른 오답 {p['fastWrong']} · 느린 오답 {p['slowWrong']} · 상한 넘김 {p['capped']}")
        else:
            print(f"  {p['label']:<6} n={p['n']:>4}  (판정 보류) · 상한 넘김 {p['capped']}")
    print("\n난이도 라벨 점검: " + ("; ".join(r["label_inversions"]) if r["label_inversions"] else "뒤집힘 없음(또는 판정할 만큼 쌓이지 않음)"))
    if r["not_understood"]:
        print(f"해설이 이해되지 않았다 표시 {len(r['not_understood'])}문항: {', '.join(r['not_understood'][:10])}")
    print("고른 오답 보기의 설명 누락은 concept_queue.py 의 [dist] 를 본다.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
