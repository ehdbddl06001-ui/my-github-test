"""풀이 신호(2026-12-11) — 풀이 시간 ms · 확신도 conf · 문항 오류 신고(flag suspect) · 연구용 표 · 분석 카드 집계.

  python pipelines/test_answer_signals.py
고정 픽스처만 쓴다(실제 콘텐츠 · 기록을 읽지 않는다). node 가 없으면(PC) JS 덩이 실행 시험은 건너뛴다 — Actions(tests.yml)에서 돈다.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import item_stats as IS  # noqa: E402
import learning_export as LX  # noqa: E402
import learning_log as ll  # noqa: E402
import question_reports as QR  # noqa: E402

ROOT = ll.ROOT
APP = (ROOT / "docs" / "app.js").read_text(encoding="utf-8")
LEARN = (ROOT / "docs" / "learn.js").read_text(encoding="utf-8")
ANALYTICS = (ROOT / "docs" / "analytics.js").read_text(encoding="utf-8")


def ev(eid, kind, t, **kw):
    return {"eid": eid, "kind": kind, "t": t, **kw}


def ans(eid, qid, obj, t, day, ok, **kw):
    return ev(eid, "answer", t, qid=qid, objective=obj, ok=ok, day=day, mode=kw.pop("mode", "deck"), **kw)


def block(src: str, name: str) -> str:
    a, b = src.index(f"/* <{name}>"), src.index(f"/* </{name}> */")
    return src[a:b]


def run_node(script: str) -> dict:
    node = shutil.which("node")
    if not node:
        raise unittest.SkipTest("node 없음")
    r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        raise AssertionError(r.stderr)
    return json.loads(r.stdout)


def learn_states_js(events: list[dict]) -> dict:
    """learn.js 를 test_learning_books 와 같은 방식(vm + 가짜 localStorage)으로 돌려 states() 를 받는다."""
    harness = (
        "const fs=require('fs');const vm=require('vm');const store={};"
        "const ctx={window:{},location:{hostname:'localhost',protocol:'https:'},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v}},"
        "KMLE:[],USMLE:[],IMAGING:[],console};vm.createContext(ctx);"
        f"store['medkos_learning_events']=JSON.stringify({json.dumps(events)});"
        f"vm.runInContext(fs.readFileSync({json.dumps(str(ROOT / 'docs' / 'learn.js'))},'utf8')+';this.__S=LEARN.states();',ctx);"
        "const out={};for(const [k,s] of Object.entries(ctx.__S)){out[k]=[s.status,s.priority||0,s.applied,s.wrongs,!!s.flags.guessed]}"
        "console.log(JSON.stringify(out));")
    return run_node(harness)


def py_states(events: list[dict]) -> dict:
    return {k: [s.status, s.priority, s.applied, s.wrongs, bool(s.flags.get("guessed"))] for k, s in ll.states(events).items()}


class AnswerTime(unittest.TestCase):
    """ms = 문항이 그려진 때부터 채점까지 화면이 보인 동안만 · 상한 넘으면 상한 + msCapped."""

    def test_block_has_no_dom(self):
        b = block(APP, "answer-signals")
        for bad in ("$(", "document", "window", "localStorage"):
            self.assertNotIn(bad, b)

    def test_wiring(self):
        # 문항을 그릴 때 시계를 새로 시작하고(돌아온 문항은 돌아온 때부터), 채점이 시간 · 확신도를 기록에 넘긴다
        self.assertIn("QSIG.t0 = answered ? null : ANSWER_CLOCK.now();", APP)
        self.assertIn("LEARN.onAnswer(q, chosenIdx, ok, trackOf(q), sig)", APP)
        self.assertIn("LEARN.onVariantAnswer(q, chosenIdx, ok, sig)", APP)
        self.assertIn("function onAnswer(q, chosenIdx, ok, track, sig)", LEARN)
        self.assertIn('document.addEventListener("visibilitychange"', APP)
        # 「펜으로 풀기」는 앱의 보기 단추를 누른다 — 같은 grade 를 지나므로 시간이 같이 남는다
        self.assertIn('document.querySelectorAll("#options .opt")[i]', (ROOT / "docs" / "ink.js").read_text(encoding="utf-8"))

    def test_visible_ms_and_cap(self):
        b = block(APP, "answer-signals")
        out = run_node(b + ";console.log(JSON.stringify({"
                       "plain:visibleMs(1000,31000,[]),"
                       "hid:visibleMs(0,60000,[[10000,40000]]),"
                       "open:visibleMs(0,60000,[[50000,null]]),"
                       "overlap:visibleMs(0,60000,[[10000,30000],[20000,40000],[35000,36000]]),"
                       "outside:visibleMs(10000,20000,[[0,12000],[18000,99000]]),"
                       "bad:visibleMs(5,1,[]),"
                       "f1:answerSignalFields(42000.4,null),f2:answerSignalFields(700000,3),f3:answerSignalFields(null,2),"
                       "f4:answerSignalFields(1000,true),f5:answerSignalFields(1000,4),cap:MS_CAP}));")
        self.assertEqual(out["plain"], 30000)
        self.assertEqual(out["hid"], 30000)                      # 가려진 30초는 빼고
        self.assertEqual(out["open"], 50000)                     # 아직 가려진 구간은 지금까지로
        self.assertEqual(out["overlap"], 30000)                  # 겹친 구간은 한 번만
        self.assertEqual(out["outside"], 6000)                   # 시계 밖으로 삐져나간 구간은 잘라서
        self.assertIsNone(out["bad"])
        self.assertEqual(out["f1"], {"ms": 42000})
        self.assertEqual(out["f2"], {"ms": out["cap"], "msCapped": True, "conf": 3})
        self.assertEqual(out["f3"], {"conf": 2})                 # 시간을 못 쟀으면 필드 없음
        self.assertEqual(out["f4"], {"ms": 1000})                # 확신도는 1~3 정수만
        self.assertEqual(out["f5"], {"ms": 1000})
        self.assertEqual(out["cap"], 600000)


class ConfidenceRules(unittest.TestCase):
    OBJ = "cn.x.y.z"

    def test_guess_correct_is_like_guessed_flag(self):
        e = [ans("a1", "q1", self.OBJ, "2026-12-11T01:00:00Z", "2026-12-11", True, conf=1)]
        s = ll.states(e)[self.OBJ]
        flag = ll.states([ev("f1", "flag", "2026-12-11T01:00:00Z", qid="q1", objective=self.OBJ, flag="guessed", on=True)])[self.OBJ]
        self.assertEqual((s.status, s.priority, s.flags.get("guessed")), (flag.status, flag.priority, True))
        # 나중에 「찍었다」 표시를 끄면 풀린다(표시와 같은 효과)
        off = e + [ev("f2", "flag", "2026-12-11T01:01:00Z", qid="q1", objective=self.OBJ, flag="guessed", on=False)]
        self.assertIsNone(ll.states(off)[self.OBJ].status)

    def test_no_chip_is_unchanged(self):
        plain = [ans("a1", "q1", self.OBJ, "2026-12-11T01:00:00Z", "2026-12-11", True)]
        self.assertIsNone(ll.states(plain)[self.OBJ].status)
        for c in (2, 3, True, "1", 0, 7):
            self.assertIsNone(ll.states([dict(plain[0], conf=c)])[self.OBJ].status, c)

    def test_confident_wrong_raises_priority(self):
        w = [ans("a1", "q1", self.OBJ, "2026-12-11T01:00:00Z", "2026-12-11", False)]
        cw = [dict(w[0], conf=3)]
        self.assertEqual(ll.states(cw)[self.OBJ].priority, ll.states(w)[self.OBJ].priority + 2)
        self.assertEqual(ll.states(cw)[self.OBJ].status, ll.states(w)[self.OBJ].status)
        self.assertEqual(ll.states([dict(w[0], conf=1)])[self.OBJ].priority, ll.states(w)[self.OBJ].priority)

    def test_wrong_panel_line(self):
        self.assertIn("확신하고 고른 답이 틀렸습니다 — 잘못 알고 있던 내용일 수 있습니다", LEARN)

    def test_js_and_python_agree(self):
        events = [ans("a1", "q1", "o1", "2026-12-11T01:00:00Z", "2026-12-11", True, conf=1),
                  ans("b1", "q2", "o2", "2026-12-11T01:00:00Z", "2026-12-11", False, conf=3),
                  ans("b2", "q3", "o2", "2026-12-11T02:00:00Z", "2026-12-11", False, conf=3, ms=5000),
                  ans("c1", "q4", "o3", "2026-12-11T01:00:00Z", "2026-12-11", True, conf=True),
                  ans("d1", "q5", "o4", "2026-12-11T01:00:00Z", "2026-12-11", True, conf=1),
                  ev("d2", "flag", "2026-12-11T01:05:00Z", qid="q5", objective="o4", flag="guessed", on=False),
                  ans("e1", "q6", "o5", "2026-12-10T01:00:00Z", "2026-12-10", False, conf=2),
                  ans("e2", "q7", "o5", "2026-12-11T01:00:00Z", "2026-12-11", True, conf=1, mode="variant"),
                  ev("s1", "flag", "2026-12-11T03:00:00Z", qid="q8", objective="o6", flag="suspect", on=True, why="answer")]
        self.assertEqual(learn_states_js(events), py_states(events))


class SuspectReports(unittest.TestCase):
    OBJ = "cn.x.y.z"

    def test_suspect_does_not_touch_learning_state(self):
        base = [ans("a1", "q1", self.OBJ, "2026-12-11T01:00:00Z", "2026-12-11", True)]
        rep = base + [ev("s1", "flag", "2026-12-11T01:01:00Z", qid="q1", objective=self.OBJ, flag="suspect", on=True, why="answer", note="정답이 C 같다")]
        self.assertEqual(py_states(rep), py_states(base))
        only = [ev("s1", "flag", "2026-12-11T01:01:00Z", qid="q9", flag="suspect", on=True, why="typo")]
        self.assertEqual(ll.states(only), {})
        wrong = [ans("a1", "q1", self.OBJ, "2026-12-11T01:00:00Z", "2026-12-11", False)]
        self.assertEqual(py_states(wrong + rep[1:]), py_states(wrong))

    def test_server_accepts_the_event(self):
        js = (ROOT / "functions" / "api" / "learning.js").read_text(encoding="utf-8")
        self.assertIn('"flag"', js)
        self.assertIn("JSON.stringify(e).length <= 4000", js)
        e = {"kind": "flag", "flag": "suspect", "on": True, "why": "explanation", "note": "가" * 200, "qid": "kmle-2026-0001",
             "qver": 3, "exam": "kmle", "eid": "android-abcdef-" + "x" * 30, "t": "2026-12-11T01:00:00.000Z", "day": "2026-12-11",
             "device": "android-abcdef"}
        self.assertLess(len(json.dumps(e, ensure_ascii=False)), 4000)
        self.assertTrue(ll.valid(e))
        for k in ll.REPORT_WHY:                                   # 앱과 파이썬의 종류 이름이 같다
            self.assertIn(f'["{k}", ', LEARN)

    def _fake(self, files):
        def find(qid):
            return Path(files[qid]["path"]) if qid in files else None

        def meta(p):
            return next(m for m in files.values() if Path(m["path"]) == p)
        return find, meta

    def test_open_and_closed(self):
        files = {"q1": {"path": str(ROOT / "content/kmle/2026/q1.md"), "version": 1, "answer": "B"},
                 "q2": {"path": str(ROOT / "content/kmle/2026/q2.md"), "version": 2},
                 "q3": {"path": str(ROOT / "content/kmle/2026/q3.md"), "version": 1, "review_status": "reviewed"},
                 "q4": {"path": str(ROOT / "content/kmle/2026/q4.md"), "version": 1}}
        t = "2026-12-11T01:0{}:00Z"
        events = [ans("a1", "q1", None, t.format(0), "2026-12-11", False, chosen="C", correct="B"),
                  ev("s1", "flag", t.format(1), qid="q1", flag="suspect", on=True, why="answer", note="C 도 맞다", qver=1),
                  ev("s2", "flag", t.format(1), qid="q2", flag="suspect", on=True, why="options", qver=1),
                  ev("s3", "flag", t.format(1), qid="q3", flag="suspect", on=True, why="typo", qver=1),
                  ev("s4", "flag", t.format(1), qid="q4", flag="suspect", on=True, why="other", qver=1),
                  ev("s5", "flag", t.format(2), qid="q4", flag="suspect", on=False, qver=1),
                  ev("s6", "flag", t.format(1), qid="old-legacy-7", flag="suspect", on=True, why="answer")]
        find, meta = self._fake(files)
        rows = {r["qid"]: r for r in QR.build(events, find=find, meta_of=meta)}
        self.assertEqual(rows["q1"]["status"], "open")
        self.assertEqual((rows["q1"]["why_label"], rows["q1"]["note"], rows["q1"]["answer_now"]), ("정답이 틀린 것 같다", "C 도 맞다", "B"))
        self.assertEqual(rows["q1"]["my_answers"][0]["chosen"], "C")
        self.assertEqual(rows["q1"]["path"], "content/kmle/2026/q1.md")
        self.assertEqual((rows["q2"]["status"], rows["q2"]["closed_because"]), ("closed", "판 올라감 v1→v2"))
        self.assertEqual(rows["q3"]["status"], "closed")
        self.assertEqual((rows["q4"]["status"], rows["q4"]["closed_because"], rows["q4"]["why"]), ("closed", "취소", "other"))
        self.assertEqual((rows["old-legacy-7"]["status"], rows["old-legacy-7"]["missing"]), ("open", True))   # 못 찾아도 묻지 않는다
        # 취소 뒤 다시 신고하면 다시 열린다
        again = events + [ev("s7", "flag", t.format(3), qid="q4", flag="suspect", on=True, why="typo", qver=1)]
        self.assertEqual({r["qid"]: r for r in QR.build(again, find=find, meta_of=meta)}["q4"]["status"], "open")


class ResearchExport(unittest.TestCase):
    def test_columns_and_values(self):
        qs = {"q1": {"topic": "Cardiology", "difficulty": 3, "design": {"target": "치료", "steps": 2}, "objective": "o1"},
              "img1": {"topic": "피부", "kmle_topic": "Dermatology", "design": {"target": "진단"}},
              "img2": {"topic": "순환기"}, "u1": {"topic": "Surgery"}}
        events = [ans("e1", "q1", "o1", "2026-12-01T01:00:00Z", "2026-12-01", False, exam="kmle", chosen="A", correct="B",
                      ms=41000, conf=3, track="base", device="android-abc123", qver=1),
                  ans("e2", "q1", "o1", "2026-12-08T01:00:00Z", "2026-12-08", True, exam="kmle", ms=600000, msCapped=True, device="pc-x"),
                  ans("e3", "o1#v1", "o1", "2026-12-09T01:00:00Z", "2026-12-09", True, mode="variant", conf=True),
                  ans("e4", "img1", None, "2026-12-09T02:00:00Z", "2026-12-09", True, exam="imaging"),
                  ans("e5", "u1", None, "2026-12-09T03:00:00Z", "2026-12-09", True, exam="usmle"),
                  dict(ans("e1", "q1", "o1", "2026-12-01T01:00:00Z", "2026-12-01", False), chosen="Z"),   # 같은 eid 는 한 번
                  ev("v1", "view", "2026-12-01T01:00:01Z", qid="q1", what="explanation")]
        rows = LX.rows(events, qs)
        self.assertEqual(len(rows), 5)
        self.assertEqual(list(rows[0]), LX.COLUMNS)
        r1, r2, r3, r4, r5 = rows
        self.assertEqual((r1["device_kind"], r1["subject"], r1["target"], r1["steps"], r1["attempt"], r1["first"], r1["ok"],
                          r1["ms"], r1["conf"], r1["days_since_prev"], r1["track"], r1["chosen"]),
                         ("android", "Cardiology", "치료", 2, 1, 1, 0, 41000, 3, "", "base", "A"))
        self.assertEqual((r2["attempt"], r2["first"], r2["ms"], r2["ms_capped"], r2["days_since_prev"], r2["conf"]), (2, 0, 600000, 1, 7, ""))
        self.assertEqual((r3["mode"], r3["subject"], r3["conf"], r3["exam"]), ("variant", "Cardiology", "", ""))   # 변형 = 같은 목표 문항의 과목
        self.assertEqual(r4["subject"], "Dermatology")
        self.assertEqual(r5["subject"], "General Surgery")
        self.assertEqual(LX.subject_of({"topic": "순환기"}), "Cardiology")
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "a.csv"
            LX.write_csv(p, rows)
            head = p.read_text(encoding="utf-8").splitlines()
            self.assertEqual(head[0], ",".join(LX.COLUMNS))
            self.assertEqual(len(head), 6)


def sig_events() -> list[dict]:
    """분석 카드 픽스처 — 확신 25(정답 20) · 반반 19 · 찍음 3 · 확신도 없음 4, KMLE 30개는 ms 가 있다."""
    out = []
    i = 0
    def add(ok, **kw):
        nonlocal i
        i += 1
        out.append(ans(f"x{i:03d}", f"q{i:03d}", None, f"2026-12-{1 + i % 9:02d}T01:{i % 60:02d}:00Z", f"2026-12-{1 + i % 9:02d}", ok, **kw))
    for k in range(25):
        add(k < 20, conf=3, exam="kmle", ms=20000 + k * 1000)       # KMLE 25개(ms 20~44초)
    for k in range(19):
        add(k % 2 == 0, conf=2, exam="usmle", ms=60000)
    for k in range(3):
        add(False, conf=1, exam="kmle", ms=5000 + k)                 # 빠른 오답 셋(중앙값의 절반 이하)
    for k in range(2):
        add(False, exam="kmle", ms=200000)                           # 느린 오답 둘
    add(True, exam="kmle", ms=600000, msCapped=True)                 # 상한 — 중앙값에서 뺀다
    add(True, conf=True, exam="imaging")                             # 이상한 확신도 = 없음
    return out


class AnalyticsCards(unittest.TestCase):
    def test_python_conf_and_pace_with_20_rule(self):
        ev_ = sig_events()
        c = IS.conf_stats(ev_)
        rows = {r["conf"]: r for r in c["rows"]}
        self.assertEqual((rows[3]["n"], rows[3]["ok"], rows[3]["enough"], rows[3]["acc"]), (25, 20, True, 0.8))
        self.assertEqual((rows[2]["n"], rows[2]["enough"], rows[2]["acc"]), (19, False, None))     # 19 = 판정 보류
        self.assertEqual((rows[1]["n"], rows[1]["acc"]), (3, None))
        self.assertEqual(c["none"], 4)
        p = {x["exam"]: x for x in IS.pace_stats(ev_)}
        k = p["kmle"]
        self.assertEqual((k["n"], k["capped"], k["enough"], k["wrong"]), (30, 1, True, 10))
        self.assertEqual(k["fastWrong"], 3)
        self.assertEqual(k["slowWrong"], 2)
        self.assertEqual(k["medianSec"], 31.5)                    # 30개(5초 셋 · 20~44초 25개 · 200초 둘)의 가운데 31 · 32초
        self.assertEqual((p["usmle"]["n"], p["usmle"]["enough"], p["usmle"]["medianSec"]), (19, False, None))
        self.assertEqual(p["imaging"]["n"], 0)
        out = IS.build(ev_, {})
        self.assertIn("conf", out)
        self.assertIn("pace", out)

    def test_block_has_no_dom(self):
        b = block(ANALYTICS, "answer-signals-stats")
        for bad in ("document", "localStorage", "innerHTML", "LEARN"):
            self.assertNotIn(bad, b)
        self.assertIn("const SIG_MIN = 20;", b)
        self.assertEqual(IS.MIN_GROUP, 20)

    def test_js_matches_python(self):
        b = block(ANALYTICS, "answer-signals-stats")
        ev_ = sig_events()
        out = run_node(b + f";const ev={json.dumps(ev_)};console.log(JSON.stringify({{c:calibrationStats(ev),p:paceStats(ev)}}));")
        self.assertEqual(out["c"], json.loads(json.dumps(IS.conf_stats(ev_))))
        self.assertEqual(out["p"], json.loads(json.dumps(IS.pace_stats(ev_))))

    def test_digest(self):
        b = block(ANALYTICS, "answer-signals-stats")
        qs = [{"id": f"c{i}", "subj": "Cardiology", "created": "2026-12-10" if i < 14 else "2026-10-01"} for i in range(40)]
        qs += [{"id": f"n{i}", "subj": "Neurology", "created": "2026-09-01"} for i in range(10)]
        ev_ = [ans(f"a{i}", f"c{i}", None, f"2026-12-{1 + i % 10:02d}T01:00:00Z", f"2026-12-{1 + i % 10:02d}", i % 4 != 0) for i in range(28)]
        ev_ += [ans("r1", "c0", None, "2026-12-11T01:00:00Z", "2026-12-11", True)]                       # 다시 풀기 — 첫 풀이 아님
        ev_ += [{"kind": "answer", "qid": "c0", "ok": False, "day": "2026-12-01", "t": ev_[0]["t"]}]    # 서버 사본(eid 없음) — 한 번만
        ev_ += [ans("o1", "n0", None, "2026-10-01T01:00:00Z", "2026-10-01", True)]                       # 28일 밖
        ev_ += [ans("v1", "c1#v1", None, "2026-12-05T01:00:00Z", "2026-12-05", True, mode="variant")]
        g = run_node(b + f";console.log(JSON.stringify(digestStats({json.dumps(qs)},{json.dumps(ev_)},'2026-12-11',28)));")
        self.assertEqual((g["total"], g["solved"], g["unsolved"]), (50, 29, 21))
        rows = {r["subj"]: r for r in g["rows"]}
        self.assertEqual((rows["Cardiology"]["solved"], rows["Cardiology"]["ok"], rows["Cardiology"]["enough"]), (28, 21, True))
        self.assertEqual(rows["Cardiology"]["acc"], 0.75)
        self.assertEqual((rows["Neurology"]["solved"], rows["Neurology"]["enough"], rows["Neurology"]["acc"]), (1, False, None))
        self.assertEqual((g["recentFirst"], g["recentAll"], g["newQ"]), (28, 29, 14))
        self.assertEqual(g["perDay"], 1.0)
        self.assertEqual(g["weeks"], 3.0)                          # 21 ÷ 1 문항/일 = 21일
        self.assertEqual(g["more"], 11)                            # 0.5 문항/일 × 21일 ≈ 10.5 → 11
        none = run_node(b + f";console.log(JSON.stringify(digestStats({json.dumps(qs)},[],'2026-12-11',28)));")
        self.assertIsNone(none["weeks"])

    def test_cards_are_rendered_without_decoration(self):
        for t in ("확신도별 정답률(보정)", "풀이 속도", "소화율", "판정 보류"):
            self.assertIn(t, ANALYTICS)
        self.assertIn("questions,", APP)                              # 앱이 subjCanon 문항 목록을 넘긴다


class Cause(unittest.TestCase):
    def test_all_routes(self):
        out = run_node(block(LEARN, "error-cause") + """
const signals=[{conf:1},{trap_type:'similar_disease'},{trap_type:'wrong_workup_order'},
 {trap_type:'wrong_indication'},{ms:5000},{conf:3},{ms:100000}];
const items=signals.map(suggestErrorCause);
console.log(JSON.stringify({items,routes:items.map(routeNextStudyByCause)}));
""")
        self.assertEqual(set(out["items"]), ll.ERROR_CAUSES)
        self.assertEqual(out["routes"], ["concept","differential_quiz","clinical_sim","condition_variants",
                                         "highlight_clues","counterexample_first","timed_drill"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
