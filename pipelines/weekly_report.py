"""주간 학습 리포트(2026-12-11) — 한 주(KST 월~일)를 마크다운 한 장으로 표준 출력에 낸다. 저장소에 파일을 쓰지 않는다.

앱 docs/weekly.js 의 <weekly-stats> 덩이와 **같은 계산**이다(test_weekly_report.py 가 같은 픽스처로 JS = Python 을 맞춰 본다).
규칙은 그 덩이의 머리 주석이 원본이다 — 한쪽을 고치면 다른 쪽도.

  python pipelines/weekly_report.py                    # 이번 주(오늘 KST 기준)
  python pipelines/weekly_report.py --week 2026-12-01  # 그 날이 든 주
  python pipelines/weekly_report.py --back 1           # 지난주
  python pipelines/weekly_report.py --steps 1,7,30     # 복습 간격(앱의 기기 설정 medkos_review_steps 와 같은 꼴)
  python pipelines/weekly_report.py --json             # 집계 원자료(JSON)

읽는 것: 학습 기록 learning_log.load_all()(state/learning_sync), 문항 content/{kmle,usmle,imaging}(과목 = subjCanon 규칙,
만든 날 = 웹 번들의 created 규칙). 집중 과목 기간은 기기 설정이라 저장소에 없다 — --focus '<JSON>' 으로 넘길 때만 쓴다.
"""
from __future__ import annotations

import argparse
import json
import math
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
import learning_log as ll  # noqa: E402

WK_MIN = 20
WK_EXAMS = [("kmle", "KMLE"), ("usmle", "USMLE"), ("imaging", "영상")]
WK_DOW = ["월", "화", "수", "목", "금", "토", "일"]


def _jsround(x: float) -> int:
    """JS Math.round — 0.5 는 위로."""
    return math.floor(x + 0.5)


def _num(x: Any) -> str:
    """JS 의 숫자 → 글자와 같게(3.0 → 「3」)."""
    if isinstance(x, float) and x.is_integer():
        return str(int(x))
    return str(x)


def wk_add(day: str, n: int) -> str:
    try:
        return (datetime.strptime(str(day), "%Y-%m-%d") + timedelta(days=n)).strftime("%Y-%m-%d")
    except ValueError:
        return ""


def wk_diff(a: str, b: str) -> int:
    return (datetime.strptime(b, "%Y-%m-%d") - datetime.strptime(a, "%Y-%m-%d")).days


def wk_monday(day: str) -> str:
    try:
        d = datetime.strptime(str(day), "%Y-%m-%d")
    except ValueError:
        return ""
    return (d - timedelta(days=d.weekday())).strftime("%Y-%m-%d")


def kst_today() -> str:
    return (datetime.now(timezone.utc) + timedelta(hours=9)).strftime("%Y-%m-%d")


def _day_of(e: dict) -> str:
    return e.get("day") or (ll.kst_day(e["t"]) if e.get("t") else "")


def _conf(e: dict) -> int:
    return ll.conf_of(e)


def _ms(e: dict) -> float | None:
    v = e.get("ms")
    return v if isinstance(v, (int, float)) and not isinstance(v, bool) and v >= 0 else None


def _rate(ok: int, n: int) -> float | None:
    return _jsround(ok * 1000 / n) / 1000 if n >= WK_MIN else None


def _median(xs: list[float]) -> float | None:
    if not xs:
        return None
    s = sorted(xs)
    m = len(s) >> 1
    return s[m] if len(s) % 2 else (s[m - 1] + s[m]) / 2


def digest_eta(unsolved: int, recent_first: int, new_q: int, D: int) -> dict:
    """analytics.js digestEta 와 같은 식."""
    per_day = _jsround(recent_first / D * 10) / 10
    new_per_day = _jsround(new_q / D * 10) / 10
    weeks = _jsround(unsolved / (recent_first / D) / 7 * 10) / 10 if recent_first > 0 else None
    more = _jsround(new_q / D * weeks * 7) if weeks is not None else None
    return {"perDay": per_day, "newPerDay": new_per_day, "weeks": weeks, "more": more, "stuck": new_per_day >= per_day}


def _bucket(frm: str) -> dict:
    return {"from": frm, "to": wk_add(frm, 6), "days": [{"day": wk_add(frm, i), "n": 0, "ok": 0} for i in range(7)],
            "n": 0, "ok": 0, "first": {"n": 0, "ok": 0}, "retry": {"n": 0, "ok": 0}, "variant": {"n": 0, "ok": 0},
            "msN": 0, "msSum": 0, "studyDays": 0}


def _acc_cmp(c: dict, p: dict) -> dict:
    hold = c["n"] < WK_MIN or p["n"] < WK_MIN
    return {"cur": _rate(c["ok"], c["n"]), "prev": _rate(p["ok"], p["n"]), "hold": hold,
            "diff": None if hold else _jsround((c["ok"] / c["n"] - p["ok"] / p["n"]) * 1000) / 10}


def week_stats(events: list[dict], week_start: str, questions: list[dict], opt: dict | None = None) -> dict:
    o = opt or {}
    steps = list(o.get("steps") or [1, 7])
    ws = wk_monday(week_start)
    we, ps, pe = wk_add(ws, 6), wk_add(ws, -7), wk_add(ws, -1)
    today = o.get("today") or we
    current = ws <= today <= we
    ref_end = (pe if today < ws else today) if today < we else we
    Q: dict[str, dict] = {}
    obj_of: dict[str, str] = dict(o.get("qidMap") or {})
    subj_by_obj: dict[str, str] = {}
    for q in questions or []:
        if not q or not q.get("id") or q["id"] in Q:
            continue
        Q[q["id"]] = q
        obj = q.get("obj") or q.get("objective") or obj_of.get(q["id"])
        if obj:
            obj_of[q["id"]] = obj
            subj_by_obj.setdefault(obj, q.get("subj") or "Other")
    cur, prev = _bucket(ws), _bucket(ps)
    seen: set[str] = set()
    first_day: dict[str, str] = {}
    sched: dict[str, dict] = {}
    ap: dict[str, dict] = {}
    snap0 = None
    arrived: set[str] = set()
    redone: set[str] = set()
    carried: set[str] = set()
    subj: dict[str, dict] = {}
    conf_wrong: list[dict] = []
    cw_seen: set[str] = set()
    conf_n = guess_ok = 0
    pace = {ex: {"all": [], "capped": 0} for ex, _ in WK_EXAMS}

    def snapshot() -> dict:
        return {"done": sum(1 for a in ap.values() if a["applied"]),
                "overdue": sum(1 for r in sched.values() if r["due"] and r["due"] < ws)}

    evs = sorted((e for e in (events or []) if isinstance(e, dict)), key=lambda e: (str(e.get("t") or ""), str(e.get("eid") or "")))
    for e in evs:
        if e.get("kind") != "answer":
            continue
        day = _day_of(e)
        if not day:
            continue
        if day > we:
            break
        if snap0 is None and day >= ws:
            snap0 = snapshot()
        qid = e.get("qid") or ""
        key = e.get("objective") or ((obj_of.get(qid) or "q:" + qid) if qid else "")
        ok = bool(e.get("ok"))
        if key:
            r = sched.get(key)
            if day >= ws and r and r["due"] and r["due"] <= day:
                if r["due"] >= ws:
                    arrived.add(key)
                    redone.add(key)
                else:
                    carried.add(key)
            if not ok:
                sched[key] = {"stage": 0, "due": wk_add(day, steps[0])}
            elif r and r["due"] and day >= r["due"]:
                r["stage"] += 1
                r["due"] = wk_add(day, steps[r["stage"]]) if r["stage"] < len(steps) else ""
            a = ap.setdefault(key, {"wrongs": 0, "wq": set(), "lwd": "", "applied": False})
            if not ok:
                a["wrongs"] += 1
                a["wq"].add(qid)
                a["lwd"] = day
                a["applied"] = False
            elif a["wrongs"] and day > a["lwd"] and (e.get("mode") == "variant" or qid not in a["wq"]):
                a["applied"] = True
        if not qid:
            continue
        if e.get("mode") == "variant":
            kind = "variant"
        elif qid in seen:
            kind = "retry"
        else:
            kind = "first"
            seen.add(qid)
            if qid in Q:
                first_day[qid] = day
        b = cur if day >= ws else prev if day >= ps else None
        if b is None:
            continue
        d = b["days"][wk_diff(b["from"], day)]
        d["n"] += 1
        b["n"] += 1
        b[kind]["n"] += 1
        if ok:
            d["ok"] += 1
            b["ok"] += 1
            b[kind]["ok"] += 1
        ms = _ms(e)
        if ms is not None:
            b["msN"] += 1
            b["msSum"] += ms
        if b is not cur:
            continue
        obj = e.get("objective") or obj_of.get(qid) or ""
        s = (Q[qid].get("subj") if qid in Q else None) or (subj_by_obj.get(obj) if obj else None) or "Other"
        sr = subj.setdefault(s, {"subj": s, "n": 0, "ok": 0})
        sr["n"] += 1
        if ok:
            sr["ok"] += 1
        cf = _conf(e)
        if cf:
            conf_n += 1
            if cf == 3 and not ok and qid not in cw_seen:
                cw_seen.add(qid)
                conf_wrong.append({"qid": qid, "obj": e.get("objective") or obj_of.get(qid) or "", "exam": e.get("exam") or ""})
            if cf == 1 and ok:
                guess_ok += 1
        pb = pace.get(e.get("exam"))
        if pb is not None and ms is not None:
            if e.get("msCapped"):
                pb["capped"] += 1
            else:
                pb["all"].append(ms)
    if snap0 is None:
        snap0 = snapshot()
    done_end = sum(1 for a in ap.values() if a["applied"])
    overdue_end = rest_week = next_week = 0
    nx0, nx1 = wk_add(we, 1), wk_add(we, 7)
    for k, r in sched.items():
        due = r["due"]
        if not due:
            continue
        if due <= ref_end:
            overdue_end += 1
            if due >= ws:
                arrived.add(k)
        elif due <= we:
            rest_week += 1
        elif nx0 <= due <= nx1:
            next_week += 1
    for b in (cur, prev):
        b["studyDays"] = sum(1 for x in b["days"] if x["n"])

    def unsolved_at(d: str) -> int:
        n = 0
        for qid_, q in Q.items():
            c = q.get("created")
            if c and c > d:
                continue
            f = first_day.get(qid_)
            if not (f and f <= d):
                n += 1
        return n
    new_q = sum(1 for q in Q.values() if q.get("created") and ws <= q["created"] <= we)
    first_solved = sum(1 for f in first_day.values() if ws <= f <= we)
    unsolved_start, unsolved_end = unsolved_at(pe), unsolved_at(we)
    D = max(1, wk_diff(ws, ws if ref_end < ws else ref_end) + 1)
    eta = digest_eta(unsolved_end, first_solved, new_q, D)
    periods = o.get("focus") or []
    focus_subs: dict[str, bool] = {}
    for p in periods:
        if p and p.get("subject") and p["from"] <= we and p["to"] >= ws:
            focus_subs[p["subject"]] = True
    subjects = [{"subj": r["subj"], "n": r["n"], "ok": r["ok"], "acc": _rate(r["ok"], r["n"]), "focus": bool(focus_subs.get(r["subj"]))}
                for r in subj.values()]
    subjects.sort(key=lambda r: (0 if r["focus"] else 1, -r["n"], r["subj"]))
    for s in sorted(focus_subs):
        if s not in subj:
            subjects.insert(sum(1 for r in subjects if r["focus"]), {"subj": s, "n": 0, "ok": 0, "acc": None, "focus": True})
    pace_rows = []
    for ex, label in WK_EXAMS:
        pb = pace[ex]
        n = len(pb["all"])
        med = _median(pb["all"])
        pace_rows.append({"exam": ex, "label": label, "n": n, "capped": pb["capped"],
                          "medianSec": _jsround(med / 100) / 10 if n >= WK_MIN else None})
    has_sig = conf_n > 0 or any(r["n"] or r["capped"] for r in pace_rows)
    ref = today if current else nx0
    focus_next = []
    for p in periods:
        if not (p and p.get("subject") and p["to"] >= ref and p["from"] <= nx1):
            continue
        start = p["from"] if p["from"] > ref else ref
        un = 0
        for qid_, q in Q.items():
            if q.get("subj") != p["subject"] or (q.get("created") and q["created"] > we):
                continue
            f = first_day.get(qid_)
            if not (f and f <= we):
                un += 1
        focus_next.append({"subject": p["subject"], "label": p.get("label") or "", "from": p["from"], "to": p["to"],
                           "daysLeft": wk_diff(start, p["to"]) + 1, "unsolved": un})
    return {
        "week": {"from": ws, "to": we}, "prev": {"from": ps, "to": pe}, "today": today, "current": current, "refEnd": ref_end,
        "min": WK_MIN, "steps": list(steps),
        "act": cur, "prevAct": prev,
        "cmp": {"n": cur["n"] - prev["n"], "first": cur["first"]["n"] - prev["first"]["n"],
                "retry": cur["retry"]["n"] - prev["retry"]["n"], "variant": cur["variant"]["n"] - prev["variant"]["n"],
                "studyDays": cur["studyDays"] - prev["studyDays"], "msSum": cur["msSum"] - prev["msSum"],
                "acc": _acc_cmp(cur, prev), "firstAcc": _acc_cmp(cur["first"], prev["first"])},
        "digest": {"newQ": new_q, "firstSolved": first_solved, "unsolvedStart": unsolved_start, "unsolvedEnd": unsolved_end,
                   "change": unsolved_end - unsolved_start, "days": D, "eta": eta},
        "review": {"arrived": len(arrived), "redone": len(redone), "overdueStart": snap0["overdue"], "carriedRedone": len(carried),
                   "overdueEnd": overdue_end, "restWeek": rest_week, "nextWeek": next_week,
                   "doneStart": snap0["done"], "doneEnd": done_end, "doneChange": done_end - snap0["done"]},
        "subjects": subjects,
        "signals": {"has": has_sig, "confN": conf_n, "guessOk": guess_ok, "confWrong": conf_wrong, "pace": pace_rows},
        "next": {"overdue": overdue_end, "restWeek": rest_week, "nextWeek": next_week, "focus": focus_next},
    }


# ── 마크다운(앱 weeklyMarkdown 과 글자까지 같다) ──────────────────────────────────────────────
def _pct(ok: int, n: int) -> str:
    if not n:
        return "-"
    return f"{ok}/{n} ({_jsround(ok * 100 / n)}%)" if n >= WK_MIN else f"{ok}/{n}"


def _signed(d: Any, unit: str = "") -> str:
    if d > 0:
        return f"▲{_num(d)}{unit}"
    if d < 0:
        return f"▼{_num(-d)}{unit}"
    return "0"


def _min(ms: float) -> int:
    return _jsround(ms / 60000)


def _md(d: str) -> str:
    p = str(d).split("-")
    return f"{int(p[1])}/{int(p[2])}"


def week_next(st: dict, nm) -> list[str]:
    N = st["next"]
    out = [f"밀린 복습 {N['overdue']}개" + (f" · 이번 주 남은 예정 {N['restWeek']}개" if N["restWeek"] else ""),
           f"다음 주({_md(wk_add(st['week']['to'], 1))}~{_md(wk_add(st['week']['to'], 7))}) 예정 {N['nextWeek']}개"]
    if N["focus"]:
        out.append(" / ".join(
            f"집중 {f['label'] or nm(f['subject'])}" + (f" ({nm(f['subject'])})" if f["label"] else "")
            + f" {_md(f['from'])}~{_md(f['to'])} · 남은 {f['daysLeft']}일 · 안 푼 문항 {f['unsolved']}개" for f in N["focus"]))
    return out[:3]


def markdown(st: dict, names: dict[str, str] | None = None) -> str:
    def nm(s: str) -> str:
        return (names or {}).get(s) or s
    A, C, G, R, S = st["act"], st["cmp"], st["digest"], st["review"], st["signals"]
    L = [f"# MedKOS 주간 리포트 {st['week']['from']} ~ {st['week']['to']}"]
    if st["current"]:
        L.append(f"(이번 주 · {st['today']}까지 {wk_diff(st['week']['from'], st['today']) + 1}일)")
    L += ["", "## 한 일"]
    L.append(f"- 푼 문항 {A['n']} (처음 {A['first']['n']} · 다시 {A['retry']['n']} · 변형 {A['variant']['n']})")
    L.append(f"- 정답: 전체 {_pct(A['ok'], A['n'])} · 첫 풀이 {_pct(A['first']['ok'], A['first']['n'])}")
    L.append(f"- 공부한 날 {A['studyDays']}일")
    L.append(f"- 걸린 시간 합 {_min(A['msSum'])}분 (시간이 기록된 {A['msN']}문항 기준)" if A["msN"] else "- 걸린 시간: 시간이 기록된 답 없음")
    L.append("- 요일별: " + " · ".join(f"{WK_DOW[i]} {d['n']}" for i, d in enumerate(A["days"])))
    L += ["", f"## 지난주와 비교 ({st['prev']['from']} ~ {st['prev']['to']})"]
    L.append(f"- 푼 문항 {_signed(C['n'])} · 처음 {_signed(C['first'])} · 다시 {_signed(C['retry'])} · 변형 {_signed(C['variant'])}"
             f" · 공부한 날 {_signed(C['studyDays'], '일')}")
    L.append(f"- 걸린 시간 합 {_signed(_min(A['msSum']) - _min(st['prevAct']['msSum']), '분')}")

    def acc_line(label: str, c: dict) -> str:
        return f"- {label} " + (f"판정 보류 (두 주 모두 {st['min']}문항 이상일 때만)" if c["hold"] else _signed(c["diff"], "%p"))
    L.append(acc_line("전체 정답률", C["acc"]))
    L.append(acc_line("첫 풀이 정답률", C["firstAcc"]))
    L += ["", "## 소화"]
    L.append(f"- 새로 생긴 문항 {G['newQ']} · 처음 푼 문항 {G['firstSolved']}")
    L.append(f"- 안 푼 문항 {G['unsolvedStart']} → {G['unsolvedEnd']} ({_signed(G['change'])})")
    E = G["eta"]
    if E:
        if E["weeks"] is None:
            L.append("- 이 주에 처음 푼 문항이 없어 남은 기간은 계산하지 않음")
        elif E["stuck"]:
            L.append(f"- 하루 새로 쌓인 {_num(E['newPerDay'])} ≥ 하루 처음 푼 {_num(E['perDay'])} — 이 속도면 안 푼 문항이 줄지 않음")
        else:
            L.append(f"- 이 속도(하루 처음 푼 {_num(E['perDay'])} · 새로 쌓인 {_num(E['newPerDay'])})면 안 푼 {G['unsolvedEnd']}문항에 "
                     f"약 {_num(E['weeks'])}주 (그동안 약 {E['more']}문항 더 쌓임)")
    L += ["", f"## 복습 (간격 {' · '.join(str(x) for x in st['steps'])}일)"]
    L.append(f"- 이 주에 예정일이 된 목표 {R['arrived']} · 그중 다시 푼 것 {R['redone']}")
    L.append(f"- 주 시작에 이미 밀려 있던 목표 {R['overdueStart']} · 그중 이 주에 푼 것 {R['carriedRedone']}")
    L.append(f"- 밀린 목표 {R['overdueEnd']} ({'오늘' if st['current'] else '주말'} 기준)"
             + (f" · 이번 주 남은 예정 {R['restWeek']}" if R["restWeek"] else ""))
    L.append(f"- 다음 주 예정 {R['nextWeek']}")
    L.append(f"- 재확인 완료 목표 {R['doneStart']} → {R['doneEnd']} ({_signed(R['doneChange'])})")
    L += ["", "## 과목"]
    if st["subjects"]:
        L += ["| 과목 | 푼 수 | 정답 |", "|---|---:|---:|"]
        for r in st["subjects"]:
            L.append(f"| {nm(r['subj'])}{' (집중)' if r['focus'] else ''} | {r['n']} | {_pct(r['ok'], r['n'])} |")
    else:
        L.append("- 푼 문항 없음")
    if S["has"]:
        L += ["", "## 확신도 · 속도"]
        L.append(f"- 확신한 오답 {len(S['confWrong'])}" + (": " + ", ".join(x["qid"] for x in S["confWrong"]) if S["confWrong"] else ""))
        L.append(f"- 찍어서 맞힘 {S['guessOk']} (확신도를 고른 답 {S['confN']}개 중)")
        L.append("- 중앙 풀이 시간: " + " · ".join(
            f"{p['label']} " + (f"판정 보류 ({p['n']}문항)" if p["medianSec"] is None else f"{_num(p['medianSec'])}초 ({p['n']}문항)")
            for p in S["pace"] if p["n"] or p["capped"]))
    L += ["", "## 다음 주에 걸린 것"]
    L += [f"- {x}" for x in week_next(st, nm)]
    return "\n".join(L) + "\n"


# ── 저장소에서 읽기(명령으로 돌릴 때만 — 시험은 쓰지 않는다) ────────────────────────────────
def load_questions() -> list[dict]:
    """[{id, subj, created, obj}] — 앱이 번들에서 만드는 목록과 같은 꼴(과목 = subjCanon, 만든 날 = 번들 created)."""
    from concepts import load_questions as lq
    import learning_export as LX
    from export_imaging_web import set_day
    out = []
    for qid, m in sorted(lq().items()):
        created = set_day(m) if str(m.get("path", "")).startswith("content/imaging/") else str(m.get("date", "") or "")
        out.append({"id": qid, "subj": LX.subject_of(m), "created": created, "obj": str(m.get("objective") or "")})
    return out


def subject_names() -> dict[str, str]:
    """docs/app.js SUBJ_KO 에서 「순환기 Cardiology」 꼴 이름(subjBoth)."""
    src = (ll.ROOT / "docs" / "app.js").read_text(encoding="utf-8")
    m = re.search(r"const SUBJ_KO = \{(.*?)\};", src, re.S)
    out: dict[str, str] = {}
    for k, v in re.findall(r'"([^"]+)":\s*"([^"]+)"', m.group(1) if m else ""):
        out[k] = f"{v} {k}"
    return out


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--week", help="그 날이 든 주(YYYY-MM-DD, 기본 = 오늘 KST)")
    ap.add_argument("--back", type=int, default=0, help="몇 주 전(--week 기준)")
    ap.add_argument("--today", help="오늘(KST) — 기본은 지금")
    ap.add_argument("--steps", default="", help="복습 간격 「1,7」(기본 = 앱 기본값)")
    ap.add_argument("--events", help="학습 기록 파일 · 폴더(기본 = state/learning_sync)")
    ap.add_argument("--focus", default="", help='집중 기간 JSON — [{"subject":"Pulmonology","from":"…","to":"…","label":"…"}]')
    ap.add_argument("--json", action="store_true", help="집계 원자료를 JSON 으로")
    a = ap.parse_args(argv)
    today = a.today or kst_today()
    ws = wk_add(wk_monday(a.week or today), -7 * a.back)
    focus = json.loads(a.focus) if a.focus else []
    if isinstance(focus, dict):
        focus = focus.get("periods") or []
    st = week_stats(ll.load_events_arg(a.events), ws, load_questions(),
                    {"steps": list(ll.parse_steps(a.steps)) if a.steps else [1, 7], "today": today, "focus": focus})
    sys.stdout.write(json.dumps(st, ensure_ascii=False, indent=1) + "\n" if a.json else markdown(st, subject_names()))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
