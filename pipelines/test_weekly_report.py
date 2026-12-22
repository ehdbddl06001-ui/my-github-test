"""주간 학습 리포트(2026-12-11) — docs/weekly.js <weekly-stats> 덩이 = pipelines/weekly_report.py.

  python pipelines/test_weekly_report.py
고정 픽스처만 쓴다(실제 콘텐츠 · 기록을 읽지 않는다). node 가 없으면(PC) JS 실행 시험은 건너뛴다 — Actions 에서 돈다.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import weekly_report as W  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
WEEKLY = (DOCS / "weekly.js").read_text(encoding="utf-8")
ANALYTICS = (DOCS / "analytics.js").read_text(encoding="utf-8")
APP = (DOCS / "app.js").read_text(encoding="utf-8")


def block(src: str, name: str) -> str:
    a, b = src.index(f"/* <{name}>"), src.index(f"/* </{name}> */")
    return src[a:b]


def run_node(script: str) -> dict:
    node = shutil.which("node")
    if not node:
        raise unittest.SkipTest("node 없음")
    r = subprocess.run([node, "-"], input=script, capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        raise AssertionError(r.stderr)
    return json.loads(r.stdout)


JS_LIB = block(ANALYTICS, "answer-signals-stats") + ";\n" + block(WEEKLY, "weekly-stats") + ";\n"


def js_week(events, ws, questions, opt, names=None) -> dict:
    return run_node(JS_LIB + f"const st=weekStats({json.dumps(events)},{json.dumps(ws)},{json.dumps(questions)},{json.dumps(opt)});"
                    f"console.log(JSON.stringify({{st, md: weeklyMarkdown(st,{json.dumps(names or {})})}}));")


_n = 0


def ans(qid, t, ok, day=None, **kw):
    """답 사건 — day 를 안 주면 옛 기록처럼 t 만 있다(KST 로 계산)."""
    global _n
    _n += 1
    e = {"eid": kw.pop("eid", f"e{_n:05d}"), "kind": "answer", "t": t, "qid": qid, "ok": ok, "mode": kw.pop("mode", "deck"),
         "objective": kw.pop("objective", None)}
    if day:
        e["day"] = day
    e.update(kw)
    return e


def T(day, h=1, m=0):
    """KST 날 day 의 h 시(KST) → UTC ISO."""
    return f"{W.wk_add(day, -1) if h < 9 else day}T{(h - 9) % 24:02d}:{m:02d}:00.000Z"


QUESTIONS = ([{"id": f"c{i}", "subj": "Cardiology", "created": "2026-12-08" if i >= 30 else "2026-11-01",
               "obj": f"cn.card.o{i}" if i < 10 else ""} for i in range(40)]
             + [{"id": f"n{i}", "subj": "Neurology", "created": "", "obj": ""} for i in range(10)]
             + [{"id": f"p{i}", "subj": "Pulmonology", "created": "2026-11-01", "obj": ""} for i in range(5)])
FOCUS = [{"id": "f1", "subject": "Pulmonology", "from": "2026-12-10", "to": "2026-12-23", "label": "호흡기 계절학기"}]
NAMES = {"Cardiology": "순환기 Cardiology", "Neurology": "신경 Neurology", "Pulmonology": "호흡기 Pulmonology"}


def fixture() -> list[dict]:
    """지난주(11-30~12-06) 6문항 · 이번 주(12-07~13) 27문항 + 변형 1."""
    ev = []
    for i in range(4):
        ev.append(ans(f"c{i}", T("2026-12-0%d" % (1 + i)), True, "2026-12-0%d" % (1 + i), exam="kmle"))
    ev.append(ans("c4", T("2026-12-05"), False, "2026-12-05", exam="kmle", ms=30000))     # o4 오답 → 예정 12-06(주 시작 전에 밀림)
    ev.append(ans("n0", "2026-12-06T14:30:00.000Z", True, exam="kmle"))                     # day 없음 · KST 12-06 23:30 → 지난주
    ev.append(ans("c10", "2026-12-06T15:30:00.000Z", True, exam="kmle", ms=40000))          # day 없음 · KST 12-07 00:30 → 이번 주(월)
    for i in range(11, 30):                                                                 # 이번 주 처음 푼 19문항(ms 는 앞 15개만)
        d = W.wk_add("2026-12-07", i % 5)
        ev.append(ans(f"c{i}", T(d, 10, i), i % 5 != 0, d, exam="kmle", **({"ms": 20000 + i * 1000} if i < 26 else {})))
    ev.append(ans("c6", T("2026-12-07", 11), False, "2026-12-07", exam="kmle", ms=15000))   # o6 → 예정 12-08, 안 풂
    ev.append(ans("cn.card.o4#v1", T("2026-12-08", 12), True, "2026-12-08", mode="variant", objective="cn.card.o4"))  # 밀린 o4 를 변형으로
    ev.append(ans("c7", T("2026-12-09", 12), False, "2026-12-09", exam="kmle", conf=2))     # o7 → 예정 12-10
    ev.append(ans("c7", T("2026-12-10", 12), True, "2026-12-10", exam="kmle", conf=1))      # 예정일에 다시(같은 문항 — 재확인 완료는 아님)
    ev.append(ans("c8", T("2026-12-10", 13), False, "2026-12-10", exam="kmle", conf=3))     # 확신한 오답 · 예정 12-11
    ev.append(ans("c9", T("2026-12-11", 9), False, "2026-12-11", exam="kmle"))              # 예정 12-12
    ev.append(ans("p0", T("2026-12-11", 10), True, "2026-12-11", exam="kmle", conf=1))      # 찍어서 맞힘 · 집중 과목
    ev.append({"eid": "flag1", "kind": "flag", "t": T("2026-12-11", 11), "qid": "c1", "flag": "suspect", "on": True})   # 신고 — 세지 않는다
    ev.append({"eid": "view1", "kind": "view", "t": T("2026-12-11", 11), "qid": "c1", "what": "explanation"})
    return ev


class Rules(unittest.TestCase):
    def test_legacy_review_goals_are_recovered_without_mutation(self):
        ev = [dict(kind="answer", eid=str(i), day=f"2026-12-0{i}", t=f"2026-12-0{i}T00:00:00Z",
                   qid=k, ok=i == 2) for i, k in [(2, "b"), (1, "a")]]
        opt = dict(today="2026-12-06", steps=[1], qidMap={"a":"shared", "b":"shared"})
        r = W.week_stats(ev, "2026-12-01", [], opt)["review"]
        self.assertEqual((r["doneEnd"], r["overdueEnd"]), (1, 0))
        self.assertEqual(run_node(JS_LIB + f"""
          const ev=Object.freeze({json.dumps(ev)}.map(e=>Object.freeze(e)));
          console.log(JSON.stringify(weekStats(ev,'2026-12-01',[],{json.dumps(opt)}).review));
        """), r)

    def test_week_boundaries(self):
        self.assertEqual(W.wk_monday("2026-12-13"), "2026-12-07")      # 일 → 그 주 월
        self.assertEqual(W.wk_monday("2026-12-07"), "2026-12-07")
        self.assertEqual(W.wk_monday("2027-01-02"), "2026-12-28")      # 해를 넘는 주
        st = W.week_stats([], "2027-01-01", [], {"today": "2027-01-05"})
        self.assertEqual((st["week"], st["prev"]), ({"from": "2026-12-28", "to": "2027-01-03"}, {"from": "2026-12-21", "to": "2026-12-27"}))
        self.assertEqual(st["act"]["days"][4]["day"], "2027-01-01")

    def test_current_week(self):
        st = W.week_stats(fixture(), "2026-12-11", QUESTIONS, {"steps": [1, 7], "today": "2026-12-11", "focus": FOCUS})
        A, P = st["act"], st["prevAct"]
        self.assertTrue(st["current"])
        # KST 경계: day 없는 기록 — 12-06 23:30 KST 는 지난주, 12-07 00:30 KST 는 이번 주 월요일
        self.assertEqual((P["n"], P["days"][6]["n"]), (6, 1))         # 일요일 = n0 하나(c10 은 이번 주)
        self.assertEqual(A["days"][0]["n"], 1 + 3 + 1)                 # 월 = c10 + c15 · c20 · c25 + c6
        self.assertEqual((A["n"], A["first"]["n"], A["retry"]["n"], A["variant"]["n"]), (27, 25, 1, 1))
        self.assertEqual((A["first"]["ok"], A["ok"]), (18, 20))      # 첫 풀이 = c10 + c11~29 중 16 + p0 (c6~c9 는 오답) · 전체 = + c7 다시 + 변형
        self.assertEqual((A["msN"], A["msSum"]), (17, 40000 + sum(20000 + i * 1000 for i in range(11, 26)) + 15000))   # ms 없는 답은 빼고
        self.assertEqual(A["studyDays"], 5)
        # 20문항 규칙 — 지난주 6문항이라 정답률 비교 보류
        self.assertTrue(st["cmp"]["acc"]["hold"])
        self.assertIsNone(st["cmp"]["acc"]["diff"])
        self.assertEqual((st["cmp"]["n"], st["cmp"]["studyDays"]), (21, -1))
        # 복습(간격 1 · 7)
        R = st["review"]
        self.assertEqual((R["overdueStart"], R["carriedRedone"]), (1, 1))          # o4: 12-06 예정 → 12-08 변형
        self.assertEqual((R["arrived"], R["redone"]), (6, 1))                      # o6 · o7 · o8 + 처음 틀린 c15 · c20 · c25(목표 없음 = q:) — o7 만 다시 풂
        self.assertEqual((R["overdueEnd"], R["restWeek"], R["nextWeek"]), (5, 1, 2))   # o6 · o8 · q:c15/20/25 밀림 · o9 12-12 · o4 12-15 · o7 12-17
        self.assertEqual((R["doneStart"], R["doneEnd"], R["doneChange"]), (0, 1, 1))   # o4 는 다른 날 변형으로 맞혀 재확인 완료
        # 소화 — 이번 주 새 문항 10(c30~39) · 처음 푼 25(c10~29 · c6~9 · p0 — 변형은 빼고)
        G = st["digest"]
        self.assertEqual(G["newQ"], 10)
        self.assertEqual(G["firstSolved"], 25)
        self.assertEqual(G["unsolvedEnd"], 55 - 31)
        self.assertEqual(G["unsolvedStart"], 45 - 6)                   # 12-06 까지 만든 45문항 − 지난주까지 푼 6
        self.assertEqual(G["days"], 5)
        self.assertEqual((G["eta"]["perDay"], G["eta"]["newPerDay"], G["eta"]["weeks"], G["eta"]["stuck"]), (5.0, 2.0, 0.7, False))   # 24 ÷ 5/일 = 4.8일
        # 과목 — 집중 과목(호흡기)이 맨 위, 20 미만은 % 없음
        S = st["subjects"]
        self.assertEqual([r["subj"] for r in S], ["Pulmonology", "Cardiology"])         # 변형은 목표의 과목(순환기)으로
        self.assertTrue(S[0]["focus"])
        self.assertEqual((S[1]["n"], S[1]["ok"], S[1]["acc"]), (26, 19, 0.731))
        # 확신도 · 속도
        sg = st["signals"]
        self.assertTrue(sg["has"])
        self.assertEqual([x["qid"] for x in sg["confWrong"]], ["c8"])
        self.assertEqual((sg["guessOk"], sg["confN"]), (2, 4))
        self.assertEqual(sg["pace"][0]["n"], 17)
        self.assertIsNone(sg["pace"][1]["medianSec"])
        # 다음 주에 걸린 것 — 집중 과목 남은 날(오늘 포함 12-11~23 = 13일) · 안 푼 문항(p1~p4)
        self.assertEqual(st["next"]["focus"][0]["daysLeft"], 13)
        self.assertEqual(st["next"]["focus"][0]["unsolved"], 4)
        md = W.markdown(st, NAMES)
        self.assertIn("판정 보류", md)
        self.assertIn("| 호흡기 Pulmonology (집중) | 1 | 1/1 |", md)
        self.assertIn("- 밀린 복습 5개 · 이번 주 남은 예정 1개", md)
        self.assertLessEqual(md.split("## 다음 주에 걸린 것")[1].count("\n- "), 3)

    def test_past_week_and_empty_week(self):
        st = W.week_stats(fixture(), "2026-12-07", QUESTIONS, {"steps": [1, 7], "today": "2026-12-20"})
        R = st["review"]
        self.assertFalse(st["current"])
        self.assertEqual((R["arrived"], R["overdueEnd"], R["restWeek"]), (7, 6, 0))   # 주말(12-13) 기준이면 o9(12-12)도 밀림
        self.assertEqual(st["next"]["focus"], [])
        empty = W.week_stats(fixture(), "2026-11-16", QUESTIONS, {"today": "2026-12-11"})
        self.assertEqual((empty["act"]["n"], empty["prevAct"]["n"], empty["review"]["doneEnd"]), (0, 0, 0))
        self.assertFalse(empty["signals"]["has"])
        self.assertIsNone(empty["digest"]["eta"]["weeks"])
        md = W.markdown(empty)
        self.assertIn("- 푼 문항 없음", md)
        self.assertNotIn("## 확신도 · 속도", md)                       # 자료가 없으면 구역을 숨긴다
        self.assertIn("- 걸린 시간: 시간이 기록된 답 없음", md)

    def test_steps_follow_setting(self):
        st = W.week_stats(fixture(), "2026-12-11", QUESTIONS, {"steps": [3], "today": "2026-12-11"})
        R = st["review"]
        # 간격 3일: o4 예정 12-08(이 주) → 같은 날 변형으로 풂 · o6 · q:c15/20/25 12-10(밀림) · o7 12-12(12-10 에 맞힌 건 예정일 전 연습) · o8 12-13 · o9 12-14
        self.assertEqual((R["overdueStart"], R["arrived"], R["redone"]), (0, 5, 1))
        self.assertEqual((R["overdueEnd"], R["restWeek"], R["nextWeek"]), (4, 2, 1))

    def test_review_matches_learning_log(self):
        # 복습 숫자는 learning_log.schedule() · states() 와 같은 규칙 — 마지막 사건까지 본 주의 끝 모습이 그 둘과 같아야 한다
        import learning_log as ll
        ev = fixture()
        obj_of = {q["id"]: q["obj"] for q in QUESTIONS if q["obj"]}
        for steps in ([1, 7], [3], [1, 7, 30]):
            st = W.week_stats(ev, "2026-12-11", QUESTIONS, {"steps": steps, "today": "2026-12-13"})
            sc = ll.schedule(ev, obj_of, steps)
            dues = [r["due"] for r in sc.values() if r["due"]]
            R = st["review"]
            self.assertEqual(R["overdueEnd"], sum(1 for d in dues if d <= "2026-12-13"), steps)
            self.assertEqual(R["nextWeek"], sum(1 for d in dues if "2026-12-14" <= d <= "2026-12-20"), steps)
            done = sum(1 for s in ll.states(ev, obj_of).values() if s.status == "done")
            self.assertEqual(R["doneEnd"], done, steps)

    def test_20_rule_both_weeks_and_year_crossing(self):
        ev = []
        for i in range(25):
            d = W.wk_add("2026-12-21", i % 7)
            ev.append(ans(f"x{i}", T(d, 12, i), i % 5 != 0, d))                         # 지난주 25문항 · 20 맞힘
        for i in range(30):
            d = W.wk_add("2026-12-28", i % 7)
            ev.append(ans(f"y{i}", T(d, 12, i), i % 10 != 0, d))                        # 이번 주 30문항 · 27 맞힘(해를 넘는 주)
        st = W.week_stats(ev, "2027-01-02", [], {"today": "2027-01-03"})
        c = st["cmp"]["acc"]
        self.assertFalse(c["hold"])
        self.assertEqual((c["cur"], c["prev"], c["diff"]), (0.9, 0.8, 10.0))
        self.assertEqual(st["act"]["days"][4]["n"], 4)                                  # 2027-01-01
        self.assertIn("전체 정답률 ▲10%p", W.markdown(st))


class JsMatchesPython(unittest.TestCase):
    CASES = [
        (lambda: fixture(), "2026-12-11", {"steps": [1, 7], "today": "2026-12-11", "focus": FOCUS}),
        (lambda: fixture(), "2026-12-07", {"steps": [1, 7], "today": "2026-12-20", "focus": FOCUS}),
        (lambda: fixture(), "2026-11-30", {"steps": [3], "today": "2026-12-11"}),
        (lambda: fixture(), "2026-11-16", {"today": "2026-12-11"}),
        (lambda: list(reversed(fixture())), "2026-12-09", {"steps": [1, 7, 30], "today": "2026-12-11", "focus": FOCUS}),   # 순서가 어긋난 입력
    ]

    def test_same_numbers_and_text(self):
        for mk, ws, opt in self.CASES:
            ev = mk()
            out = js_week(ev, ws, QUESTIONS, opt, NAMES)
            py = json.loads(json.dumps(W.week_stats(ev, ws, QUESTIONS, opt)))
            self.assertEqual(out["st"], py, ws)
            self.assertEqual(out["md"], W.markdown(py, NAMES), ws)

    def test_year_crossing(self):
        ev = [ans(f"y{i}", T(W.wk_add("2026-12-28", i % 7), 12, i), i % 3 != 0, W.wk_add("2026-12-28", i % 7), ms=1000 * i)
              for i in range(30)]
        out = js_week(ev, "2027-01-01", [], {"today": "2027-01-04"})
        self.assertEqual(out["st"], json.loads(json.dumps(W.week_stats(ev, "2027-01-01", [], {"today": "2027-01-04"}))))

    def test_fast_on_120k_events(self):
        # 사건 12만 건(답 · 열람 반반, 3년치) — 주 하나 집계가 100 ms 안(CI 여유를 두어 시험 문턱은 250 ms · 세 번 중 가장 빠른 값)
        script = JS_LIB + """
          const ev=[];const qs=[];for(let i=0;i<3500;i++)qs.push({id:'q'+i,subj:'S'+(i%20),created:'2026-0'+(1+i%9)+'-01',obj:i%3?'':'cn.o'+(i%700)});
          const t0=Date.parse('2024-01-01T00:00:00Z');
          for(let i=0;i<120000;i++){const t=new Date(t0+i*780000).toISOString();const d=new Date(Date.parse(t)+9*3600e3).toISOString().slice(0,10);
            ev.push(i%2?{eid:'e'+String(i).padStart(7,'0'),kind:'view',t,day:d,qid:'q'+(i%3500)}:
              {eid:'e'+String(i).padStart(7,'0'),kind:'answer',t,day:d,qid:'q'+(i%3500),ok:i%3!==0,mode:'deck',exam:'kmle',ms:30000,conf:1+i%3});}
          let best=1e9;let st;for(let k=0;k<3;k++){const a=Date.now();st=weekStats(ev,'2025-06-11',qs,{steps:[1,7],today:'2026-12-11'});best=Math.min(best,Date.now()-a);}
          const last=Date.now();weekStats(ev,'2026-12-11',qs,{steps:[1,7],today:'2026-12-11'});const lastMs=Date.now()-last;
          console.log(JSON.stringify({best,lastMs,n:st.act.n}));"""
        out = run_node(script)
        self.assertGreater(out["n"], 0)
        self.assertLess(out["best"], 250, out)
        self.assertLess(out["lastMs"], 400, out)


class Wiring(unittest.TestCase):
    def test_block_is_pure(self):
        b = block(WEEKLY, "weekly-stats")
        for bad in ("document", "localStorage", "innerHTML", "window"):
            self.assertNotIn(bad, b)
        self.assertIn("const WK_MIN = 20;", b)
        self.assertEqual(W.WK_MIN, 20)
        self.assertIn("digestEta(unsolvedEnd, firstSolved, newQ, D)", b)          # 소화율 카드와 같은 식을 쓴다
        self.assertIn("function digestEta(", block(ANALYTICS, "answer-signals-stats"))
        self.assertIn("digestEta };", ANALYTICS)

    def test_no_advice_words(self):
        # 사실만 — 권유 · 훈계 · 칭찬 · 목표 설정 문구를 쓰지 않는다
        for w in ("하세요", "해 보세요", "해야", "잘했", "훌륭", "축하", "화이팅", "목표를 세", "노력"):
            self.assertNotIn(w, WEEKLY, w)
            self.assertNotIn(w, (ROOT / "pipelines" / "weekly_report.py").read_text(encoding="utf-8"), w)

    def test_page_wiring(self):
        html = (DOCS / "index.html").read_text(encoding="utf-8")
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        ver = re.search(r'const VERSION = "medkos-v(\d+)"', sw).group(1)
        self.assertIn(f'<script src="weekly.js?v={ver}"></script>', html)
        self.assertLess(html.index("analytics.js?v="), html.index("weekly.js?v="))   # digestEta 를 먼저
        self.assertLess(html.index("weekly.js?v="), html.index("app.js?v="))
        self.assertIn('"./weekly.js"', sw)
        self.assertIn("MEDKOS_WEEKLY.mount()", APP)
        self.assertIn('MEDKOS_WEEKLY.homeLine($("todayBox"))', APP)
        self.assertNotRegex(WEEKLY, r"#[0-9a-fA-F]{3,8}\b|rgba?\(")                  # 색은 style.css 변수로만

    def test_python_reads_without_writing(self):
        src = (ROOT / "pipelines" / "weekly_report.py").read_text(encoding="utf-8")
        for bad in ("write_text", "open(", ".write(", "mkdir"):
            self.assertNotIn(bad, src.replace("sys.stdout.write(", ""), bad)


if __name__ == "__main__":
    unittest.main(verbosity=2)
