"""오늘의 학습 — 집중 과목(실습 · 계절학기) · 오래 전 맞힌 것 다시 확인 · 복습 간격 묶음(2026-12-11).

  python pipelines/test_focus_mode.py
node 가 없으면(PC) 앱 덩이 실행 시험은 건너뛴다 — Actions(tests.yml)에서 돈다.
PC 에서 크롬으로 돌려 보려면 MEDKOS_JS_CHROME=1(헤드리스 크롬이 node 대신 같은 스크립트를 돌린다).
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import weak_track as W  # noqa: E402
import export_weak_web as X  # noqa: E402
import learning_log as LL  # noqa: E402

ROOT = W.ROOT
APP = (ROOT / "docs" / "app.js").read_text(encoding="utf-8")
CHROME = [r"C:\Program Files\Google\Chrome\Application\chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"]


def block(name: str) -> str:
    a, b = APP.index(f"/* <{name}>"), APP.index(f"/* </{name}> */")
    return APP[a:b]


def run_js(script: str):
    """script 는 console.log(JSON) 한 번으로 결과를 낸다. node → (선택) 헤드리스 크롬 → 없으면 None."""
    node = shutil.which("node")
    if node:
        r = subprocess.run([node, "-"], input=script, capture_output=True, text=True, encoding="utf-8")
        if r.returncode:
            raise AssertionError(r.stderr)
        return json.loads(r.stdout)
    chrome = next((c for c in CHROME if os.path.exists(c)), None)
    if not (os.environ.get("MEDKOS_JS_CHROME") and chrome):
        return None
    with tempfile.TemporaryDirectory() as d:
        page = Path(d) / "t.html"
        page.write_text("<!doctype html><meta charset=utf-8><pre id=o></pre><script>"
                        "console.log=(s)=>{document.getElementById('o').textContent=s};"
                        "try{" + script.replace("</script", "<\\/script") + "}catch(e){document.getElementById('o').textContent='ERR '+e}"
                        "</script>", encoding="utf-8")
        r = subprocess.run([chrome, "--headless=new", "--disable-gpu", f"--user-data-dir={Path(d) / 'u'}",
                            "--dump-dom", page.as_uri()], capture_output=True, text=True, encoding="utf-8", timeout=120)
        m = re.search(r'<pre id="o">(.*?)</pre>', r.stdout, re.S)
        txt = (m.group(1) if m else "").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"').replace("&amp;", "&")
        if not txt or txt.startswith("ERR"):
            raise AssertionError(txt or r.stderr[-2000:])
        return json.loads(txt)


def need(out):
    if out is None:
        raise unittest.SkipTest("node 없음")
    return out


TODAY = block("today-session")
ALL = block("subject-balance") + "\n" + block("weak-track") + "\n" + TODAY


class ShortReview(unittest.TestCase):
    def test_due_reasons_with_unique_existing_questions(self):
        learn = (ROOT / "docs/learn.js").read_text(encoding="utf-8")
        recall = learn[learn.index("/* <recall-list>"):learn.index("/* </recall-list>")]
        out = need(run_js(recall + block("short-review") + """
const states = {};
for (const [key,data] of Object.entries({
  changed:{reReviewReason:'updated'}, sure:{confWrong:1}, late:{}, twice:{wrongs:2},
  flagged:{flags:{confused:true}}, later:{later:true}, finished:{status:'done',confWrong:1},
  future:{followFails:1}, absent:{reReviewReason:'new'}
})) states[key]={key,status:'need',priority:0,...data};
const plans={changed:{due:'2026-04-10'},sure:{due:'2026-04-10'}, late:{due:'2026-03-11'},
  twice:{due:'2026-04-09'},future:{due:'2026-04-11'},absent:{due:'2026-04-01'}};
const before=JSON.stringify([states,plans]), rows=recallRows(states,plans,'2026-04-10');
const qs=new Map(['changed','sure','late','twice','future'].map(k=>[k,{id:k}]));
const pick=()=>shortReview(rows,qs).map(p=>p.q.id);
const picks=pick();
qs.set('late',qs.get('sure'));
const noDup=pick();
qs.delete('changed');qs.delete('twice');
console.log(JSON.stringify({picks,noDup,few:pick(),marked:rows.filter(r=>r.marked).map(r=>r.s.key).sort(),
  repeat:rows.filter(r=>r.repeat).map(r=>r.s.key).sort(),unchanged:before===JSON.stringify([states,plans])}));
"""))
        self.assertEqual(out, dict(picks=["changed", "sure", "late"], noDup=["changed", "sure", "twice"],
                                   few=["sure"], marked=["flagged", "later"], repeat=["future", "sure", "twice"],
                                   unchanged=True))

    def test_pause_resume_and_progress_isolation(self):
        code = (block("short-review") +
                APP[APP.index("function reorderRest("):APP.index("function trackStatsText(")] +
                APP[APP.index("function saveProgress("):APP.index("function refreshResume(")])
        out = need(run_js(code + """
const day='2026-03-08',todayStr=()=>day, SHORT_KEY='test',refreshQuickReview=()=>{};
const byId=new Map([['a',{id:'a'}],['b',{id:'b',qversion:2}]]);
let deck=[...byId.values()],answers=[0],pos=1,sessionStorage=new Map();
sessionStorage.setItem=sessionStorage.set;sessionStorage.removeItem=sessionStorage.delete;
deck.shortReview=true;
reorderRest(); saveProgress();
const saved=JSON.parse(sessionStorage.get(SHORT_KEY));
const ok=record=>!!validShortReview({...saved,...record},day,byId);
clearProgress();
deck=[byId.get('a')];deck.retest=true;
saveProgress();clearProgress();
console.log(JSON.stringify([ok({}),ok({day:'2026-03-07'}),ok({ids:['a','gone']}),ok({pos:2}),
  ok({versions:[1,1]}),ok({ids:['a','a'],versions:[1,1]}),ok({answers:[-1]}),sessionStorage.size,trackOf(deck[0])]));
"""))
        self.assertEqual(out, [True, False, False, False, False, False, False, 0, None])


class Wiring(unittest.TestCase):
    """node 없이도 보는 것 — 덩이는 DOM 을 쓰지 않는다 · 고정값 · 카드 연결."""

    def test_block_pure_and_constants(self):
        self.assertNotIn("$(", TODAY)
        self.assertNotIn("localStorage", TODAY)
        self.assertIn("const TODAY_SIZES = { 10: 8, 20: 15, 30: 22 };", TODAY)        # 덱 크기 그대로
        self.assertIn("const TODAY_DUE_SHARE = 0.4;", TODAY)                           # 복습 40 % 그대로
        self.assertIn("const TODAY_FOCUS_SHARE = 0.5;", TODAY)
        self.assertIn("const TODAY_KEEP_SHARE = 0.1;", TODAY)
        self.assertIn("const TODAY_KEEP_DAYS = 60;", TODAY)
        self.assertIn('const TRACK_PATTERN = ["weak", "base", "base", "weak", "base", "weak", "base", "base", "weak", "base"];', APP)

    def test_card_wiring(self):
        html = (ROOT / "docs" / "index.html").read_text(encoding="utf-8")
        for el in ("todayFocus", "focusEdit", "todayKeep", "todayPlan", "todayStartBtn"):
            self.assertIn(f'id="{el}"', html)
        self.assertIn('const FOCUS_KEY = "medkos_focus";', APP)
        self.assertIn('const KEEP_KEY = "medkos_today_keep";', APP)
        self.assertIn("if (x.track) deckTrack[x.q.id] = x.track;", APP)              # focus 는 기록에 track 으로, 복습 · 다시 확인은 칸 없음
        self.assertIn("LEARN.onAnswer(q, chosenIdx, ok, trackOf(q)", APP)
        # 오늘의 학습은 답할 때마다 다시 엮지 않는다 — reorderRest 는 두 칸 모드에서만(집중 자리가 흩어지지 않는다)
        r = APP.index("function reorderRest()")
        self.assertIn('if (!TRACK_MODES.includes($("mode").value)) return;', APP[r:r + 200])
        self.assertIn('const TRACK_MODES = ["mix", "weak"];', APP)
        # 「학습 구역」에 항목을 늘리지 않는다
        sel = html[html.index('<select id="mode"'):]
        sel = sel[:sel.index("</select>")]
        self.assertNotIn("focus", sel)

    def test_step_presets(self):
        learn = (ROOT / "docs" / "learn.js").read_text(encoding="utf-8")
        self.assertIn("const DEFAULT_STEPS = [1, 7];", learn)                           # 기본값은 그대로
        self.assertEqual(LL.DEFAULT_STEPS, (1, 7))
        m = re.search(r"const STEP_PRESETS = (\[.*?\]);\n", learn)
        presets = json.loads(m.group(1))
        self.assertEqual([p[0] for p in presets], ["1,7", "1,7,21,60,120"])
        for v, _ in presets:                                                            # parseSteps 한도 안(1~365일 · 6단계) — 파이썬과 같은 값으로 읽힌다
            self.assertEqual(",".join(map(str, LL.parse_steps(v))), v)
        self.assertIn("setReviewSteps(b.getAttribute(\"data-steps-preset\"))", learn)


class FocusPeriods(unittest.TestCase):
    def test_periods(self):
        raw = {"v": 1, "periods": [
            {"id": "a", "subject": "Pulmonology", "from": "2026-12-21", "to": "2027-01-08", "label": "호흡기 계절학기"},
            {"id": "b", "subject": "Cardiology", "from": "2027-01-05", "to": "2027-01-20"},
            {"id": "c", "subject": "Nephrology", "from": "2026-11-01", "to": "2026-11-30"},
            {"id": "bad1", "subject": "X", "from": "2027-01-10", "to": "2027-01-01"},      # 시작 > 끝
            {"id": "bad2", "subject": "X", "from": "2027-1-1", "to": "2027-01-09"},       # 날짜 꼴
            {"id": "bad3", "subject": "", "from": "2027-01-01", "to": "2027-01-09"},
            None]}
        days = ["2026-12-20", "2026-12-21", "2027-01-05", "2027-01-08", "2027-01-09", "2026-11-15", "2027-02-01"]
        script = (TODAY + ";const P=focusPeriods(" + json.dumps(raw, ensure_ascii=False) + ");"
                  "console.log(JSON.stringify({ids:P.map(p=>p.id),arr:focusPeriods(" + json.dumps(raw["periods"][:1]) + ").length,"
                  "junk:[focusPeriods(null).length,focusPeriods('x').length,focusPeriods({}).length],"
                  "d:" + json.dumps(days) + ".map(t=>[focusSubjects(P,t),focusLater(P,t).map(p=>p.id)])}));")
        out = need(run_js(script))
        self.assertEqual(out["ids"], ["c", "a", "b"])                                    # 시작일 순 · 틀린 것은 버린다
        self.assertEqual(out["arr"], 1)                                                  # 배열 그대로도 읽는다
        self.assertEqual(out["junk"], [0, 0, 0])
        d = dict(zip(days, out["d"]))
        self.assertEqual(d["2026-12-20"], [[], ["a", "b"]])                              # 시작 전날
        self.assertEqual(d["2026-12-21"][0], ["Pulmonology"])                            # 시작일 포함
        self.assertEqual(d["2027-01-05"][0], ["Pulmonology", "Cardiology"])              # 겹침 — 둘 다, 일찍 시작한 것부터
        self.assertEqual(d["2027-01-08"][0], ["Pulmonology", "Cardiology"])              # 끝일 포함
        self.assertEqual(d["2027-01-09"][0], ["Cardiology"])                             # 끝난 다음 날
        self.assertEqual(d["2026-11-15"][0], ["Nephrology"])
        self.assertEqual(d["2027-02-01"], [[], []])                                      # 다 지났다


def _q(i, s):
    return {"id": i, "subject": s}


class TodayPlan(unittest.TestCase):
    def test_backlog_levels_preserve_focus_and_old_default(self):
        rows = need(run_js(TODAY + """
const due=Array.from({length:15},(_,i)=>({id:'d'+i}));
const fresh=due.map(q=>({q:{id:'n'+q.id}}));
console.log(JSON.stringify(['auto','balanced','catchup',null].map(backlogMode=>
  [14,15,49,50].map(overdue30Count=>todayCounts(todayPlan(due,fresh,15,
    {backlogMode,overdue30Count,focus:[{id:'focus'}]})).due))));
"""))
        self.assertEqual(rows, [[6,8,8,10],[6]*4,[10]*4,[6]*4])

    def _run(self, cases: dict):
        js = ";const f=(p)=>p.map(x=>[x.q.id,x.track,x.slot]);console.log(JSON.stringify({" + ",".join(
            f"{k}:{{p:f(todayPlan({v[0]},{v[1]},{v[2]},{v[3]})),c:todayCounts(todayPlan({v[0]},{v[1]},{v[2]},{v[3]}))}}"
            for k, v in cases.items()) + "}));"
        return need(run_js(TODAY + js))

    def setUp(self):
        self.due = json.dumps([_q(f"d{i}", "Cardiology") for i in range(20)])
        self.fresh = json.dumps([{"q": _q(f"n{i}", "Cardiology"), "track": "weak" if i % 5 in (0, 3) else "base"}
                                 for i in range(40)])
        self.focus = json.dumps([_q(f"p{i}", "Pulmonology") for i in range(30)])
        self.keep = json.dumps([_q(f"k{i}", "Neurology") for i in range(10)])

    def test_focus_share_due_cap_and_sizes(self):
        D, Fr, Fo, K = self.due, self.fresh, self.focus, self.keep
        o = lambda **kw: json.dumps(kw).replace('"__F"', Fo).replace('"__K"', K)    # noqa: E731
        out = self._run({
            "plain": (D, Fr, 15, "undefined"),
            "f15": (D, Fr, 15, o(focus="__F")),
            "f8": ("[]", Fr, 8, o(focus="__F")),
            "f22": ("[]", Fr, 22, o(focus="__F", keep="__K")),
            "fk15": (D, Fr, 15, o(focus="__F", keep="__K")),
            "k8": (D, Fr, 8, o(keep="__K")),
            "fewF": (D, Fr, 15, o(focus=[_q("p0", "Pulmonology"), _q("p1", "Pulmonology")])),
            "fewR": ("[]", Fr[:0] + "[]", 15, o(focus="__F")),
            "nothing": ("[]", "[]", 15, o(focus=[], keep=[])),
        })
        for k, v in out.items():
            ids = [x[0] for x in v["p"]]
            self.assertEqual(len(ids), len(set(ids)), k)                                  # 한 문항은 한 번
        # 집중이 없으면 예전 그대로(복습 6 → 엮은 순서 그대로)
        self.assertEqual([x[0] for x in out["plain"]["p"]], [f"d{i}" for i in range(6)] + [f"n{i}" for i in range(9)])
        self.assertEqual(out["plain"]["c"], {"due": 6, "keep": 0, "focus": 0, "weak": 4, "base": 5})
        # 15문항: 복습 6(40 %) · 새 9 중 집중 round(4.5)=5 · 두 칸 4
        c = out["f15"]["c"]
        self.assertEqual((c["due"], c["focus"], c["weak"] + c["base"]), (6, 5, 4))
        self.assertEqual(len(out["f15"]["p"]), 15)
        self.assertTrue(all(x[1] == "focus" for x in out["f15"]["p"] if x[0].startswith("p")))
        self.assertTrue(all(x[1] == "" for x in out["f15"]["p"] if x[0].startswith("d")))
        seq = "".join("F" if x[2] == "focus" else "." for x in out["f15"]["p"][6:])
        self.assertNotIn("FFF", seq)                                                      # 집중 몫이 앞에 몰리지 않는다
        self.assertEqual([x[0] for x in out["f15"]["p"] if x[2] == "focus"], [f"p{i}" for i in range(5)])   # 집중 순서 그대로
        self.assertEqual(out["f8"]["c"]["focus"], 4)                                      # 복습 없음 · 8의 절반
        self.assertEqual(len(out["f22"]["p"]), 22)
        self.assertEqual((out["f22"]["c"]["keep"], out["f22"]["c"]["focus"]), (2, 10))    # round(2.2)=2 · 남은 20의 절반
        # 복습 → 다시 확인 → 새 문항 순서, 복습 한도 40 % 유지
        p = out["fk15"]["p"]
        self.assertEqual([x[2] for x in p[:8]], ["due"] * 6 + ["keep"] * 2)
        self.assertEqual(out["fk15"]["c"], {"due": 6, "keep": 2, "focus": 4, "weak": 1, "base": 2})   # 새 7 → 집중 round(3.5)=4
        self.assertTrue(all(x[1] == "" for x in p if x[2] == "keep"))                     # 다시 확인에는 칸이 없다
        self.assertEqual(out["k8"]["c"]["keep"], 1)                                       # 최소 1문항
        self.assertEqual(out["k8"]["c"]["due"], 4)
        # 집중 과목 문항이 모자라면 두 칸이 채운다 · 두 칸이 바닥나면 집중 과목을 더
        self.assertEqual(out["fewF"]["c"]["focus"], 2)
        self.assertEqual(len(out["fewF"]["p"]), 15)
        self.assertEqual(out["fewR"]["c"]["focus"], 15)
        self.assertEqual(out["nothing"]["p"], [])

    def test_overlap_with_due_and_fresh(self):
        # 집중 문항이 복습 · 두 칸 목록에도 있으면 한 번만 — 복습이 먼저 가져간다
        due = json.dumps([_q("p0", "Pulmonology"), _q("d1", "Cardiology")])
        fresh = json.dumps([{"q": _q("p1", "Pulmonology"), "track": "weak"}] +
                           [{"q": _q(f"n{i}", "Cardiology"), "track": "base"} for i in range(20)])
        focus = json.dumps([_q(f"p{i}", "Pulmonology") for i in range(6)])
        keep = json.dumps([_q("d1", "Cardiology"), _q("k1", "Neurology")])
        out = self._run({"x": (due, fresh, 15, '{"focus":' + focus + ',"keep":' + keep + "}")})["x"]
        ids = [x[0] for x in out["p"]]
        self.assertEqual(len(ids), 15)
        self.assertEqual(len(set(ids)), 15)
        self.assertEqual(ids[:3], ["p0", "d1", "k1"])                                     # d1 은 복습으로 한 번, 다시 확인은 다음 것
        self.assertEqual(dict((x[0], x[1]) for x in out["p"])["p1"], "focus")             # 집중 몫으로 뽑힌 문항은 focus 칸


class KeepAndHelpers(unittest.TestCase):
    def test_keep_picks(self):
        ev = [
            {"kind": "answer", "qid": "old1", "ok": True, "day": "2026-09-01", "t": "2026-09-01T01"},
            {"kind": "answer", "qid": "edge60", "ok": True, "day": "2026-10-12", "t": "2026-10-12T01"},   # 딱 60일 — 아직
            {"kind": "answer", "qid": "edge61", "ok": True, "t": "2026-10-11T23:00:00"},                  # day 없으면 t 앞 10자
            {"kind": "answer", "qid": "again", "ok": True, "day": "2026-08-01", "t": "2026-08-01T01"},
            {"kind": "answer", "qid": "again", "ok": True, "day": "2026-12-01", "t": "2026-12-01T01"},    # 그 뒤 다시 풀었다
            {"kind": "answer", "qid": "wrong", "ok": False, "day": "2026-08-01", "t": "2026-08-01T02"},
            {"kind": "answer", "qid": "x#v1", "ok": True, "day": "2026-08-01", "t": "2026-08-01T03"},     # 변형
            {"kind": "view", "qid": "view1", "day": "2026-08-01"},
            {"kind": "answer", "qid": "a0", "ok": True, "day": "2026-09-01", "t": "2026-09-01T00"},
        ]
        script = (TODAY + ";console.log(JSON.stringify({k:keepPicks(" + json.dumps(ev) + ",'2026-12-11',60),"
                  "rr:roundRobin([[{id:'a'},{id:'b'},{id:'c'}],[{id:'x'},{id:'a'}]]).map(q=>q.id),"
                  "sf:subjectFirst(" + json.dumps(ev) + ",(id)=>id.startsWith('a')||id==='old1'?'P':'',"
                  "'P')}));")
        out = need(run_js(script))
        self.assertEqual(out["k"], ["a0", "old1", "edge61"])                               # 오래된 순 · 같은 날은 id 순
        self.assertEqual(out["rr"], ["a", "x", "b", "c"])
        self.assertEqual(out["sf"], {"n": 3, "ok": 3})                                     # 첫 풀이만(again 은 한 번)


class FocusTrackParity(unittest.TestCase):
    """focus 칸 — 두 칸 비교(trackStats / track_stats)에는 빠지고, 가중치(liveWeights / live_weights)에는 첫 풀이로 들어간다."""
    CFG = {"shrink_m": 10, "clip": [0.5, 2.0], "sources": [{"date": "2026-11-27"}],
           "topics": {"A": {"weight": 1.0, "n": 20, "wrong": 8}, "B": {"weight": 1.0, "n": 20, "wrong": 8}},
           "targets": {"치료": {"weight": 1.0, "n": 20, "wrong": 8}}}
    QM = {f"a{i}": ("A", "치료") for i in range(30)} | {f"b{i}": ("B", "진단") for i in range(30)}
    EV = ([{"kind": "answer", "qid": f"a{i}", "ok": False, "track": "focus", "day": "2026-12-05", "t": f"2026-12-05T{i:02d}"}
           for i in range(12)]
          + [{"kind": "answer", "qid": f"b{i}", "ok": i % 2 == 0, "track": "weak" if i < 4 else "base",
              "day": "2026-12-06", "t": f"2026-12-06T{i:02d}"} for i in range(10)]
          + [{"kind": "answer", "qid": "a0", "ok": True, "track": "", "day": "2026-12-08", "t": "2026-12-08T00"}])

    def test_python(self):
        st = W.track_stats(self.EV)
        self.assertEqual(st, {"weak": {"n": 4, "ok": 2}, "base": {"n": 6, "ok": 3}})        # focus 12건은 비교에 없다
        lw = W.live_weights(self.CFG, self.EV, "2026-12-10", self.QM)
        self.assertEqual(lw["topics"]["A"]["medkos_n"], 12)                                  # focus 첫 풀이는 가중치에 들어간다
        no_focus = W.live_weights(self.CFG, [e for e in self.EV if e.get("track") != "focus"], "2026-12-10", self.QM)
        self.assertGreater(lw["topics"]["A"]["weight"], no_focus["topics"]["A"]["weight"])

    def test_js_matches_python(self):
        script = (ALL + ";const lw=liveWeights(" + json.dumps(X.payload(self.CFG), ensure_ascii=False) + ","
                  + json.dumps(self.EV) + "," + json.dumps(self.QM, ensure_ascii=False) + ",'2026-12-10');"
                  "console.log(JSON.stringify({st:trackStats(" + json.dumps(self.EV) + "),lw:{topics:lw.topics,targets:lw.targets}}));")
        out = need(run_js(script))
        self.assertEqual(out["st"], W.track_stats(self.EV))
        py = W.live_weights(self.CFG, self.EV, "2026-12-10", self.QM)
        for sec in ("topics", "targets"):
            self.assertEqual(set(out["lw"][sec]), set(py[sec]))
            for k, v in py[sec].items():
                self.assertAlmostEqual(out["lw"][sec][k], v["weight"], delta=0.011, msg=f"{sec}.{k}")


class FocusOrderInApp(unittest.TestCase):
    """집중 자리의 순서 = 과목마다 약점 칸 가중 순서 → 사진 고르게 → 과목 번갈아(앱 focusOrder 와 같은 조합)."""

    def test_focus_order(self):
        qs = ([{"id": f"p{i}", "subject": "Pulmonology", "design": {"target": "치료" if i < 5 else "진단"},
                **({"figureImg": {"src": "x.png"}} if i % 3 == 0 else {})} for i in range(12)]
              + [{"id": f"c{i}", "subject": "Cardiology"} for i in range(4)])
        Wt = {"topics": {}, "targets": {"치료": 2.0, "진단": 0.5}}
        script = (ALL + ";const qs=" + json.dumps(qs, ensure_ascii=False) + ",Wt=" + json.dumps(Wt, ensure_ascii=False) + ";"
                  "const one=(s)=>spreadFigures(weakOrder(qs.filter(q=>q.subject===s),Wt,'2026-12-11'));"
                  "const o=roundRobin([one('Pulmonology'),one('Cardiology')]).map(q=>q.id);"
                  "console.log(JSON.stringify({o,o2:roundRobin([one('Pulmonology'),one('Cardiology')]).map(q=>q.id)}));")
        out = need(run_js(script))
        self.assertEqual(out["o"], out["o2"])                                               # 같은 날 같은 순서
        self.assertEqual(Counter(x[0] for x in out["o"][:8]), Counter({"p": 4, "c": 4}))   # 겹치면 번갈아
        self.assertIn("function focusOrder(list, subs, W, day) {", APP)
        self.assertIn("roundRobin(subs.map((s) => spreadFigures(weakOrder(list.filter((q) => subjCanon(q) === s), W, day))))", APP)


class Clerkship(unittest.TestCase):
    def test_rotation(self):
        src = (ROOT / "docs/clerkship.js").read_text(encoding="utf-8")
        core = src.split("/* <clerkship-core> */")[1].split("/* </clerkship-core> */")[0]
        result = run_js(TODAY+core+"""
const p=focusPeriods([{mode:'clerkship',subject:'A',label:'ward',from:'2026-01-02',to:'2026-01-03'}])[0];
const a={kind:'answer',qid:'q',objective:'x',t:'2026-01-01T15:00:00Z',ok:false};
const md=buildClerkshipSummaryMd(p,[a,{...a,day:'2026-01-01'},{...a,qid:'s'},{...a,objective:'y',day:p.to,ok:true}],{q:'A',s:'B'});
const nodes=[{id:'x',topic:'A',kind:'concept'},{id:'y',topic:'Anatomy',kind:'basic'}];
const resources=clerkshipResources('A',{nodes,edges:[{a:'x',b:'y',kind:'hypothesis',rel:'link'}]},s=>s);
console.log(JSON.stringify({p,md,count:resources.basics.length}));
""")
        need(result)
        self.assertEqual(result["p"]["department"], "A")
        self.assertTrue(result["p"]["oralPrepEnabled"])
        self.assertIn("2문항 · 정답률 50%", result["md"])
        self.assertIn("- x", result["md"])
        self.assertEqual(result["count"], 0)

    def test_notes_survive_the_rotation(self):
        """실습 메모 — 기간이 끝나도 보이고 리포트에 실린다 · 메모가 달린 기간은 묻고 지운다(2026-12-18)."""
        src = (ROOT / "docs/clerkship.js").read_text(encoding="utf-8")
        render = src[src.index("  function render() {"):]
        ended = render[render.index("if (expired) {"):render.index("continue;")]
        self.assertIn("memo(kept,p,dept", ended, "종료된 기간에도 메모 칸을 그린다")
        self.assertIn("buildClerkshipSummaryMd(p,LEARN.load(),subjects,titles,noteOf(p.id))", src, "리포트에 메모를 싣는다")
        self.assertRegex(src, r"return \{render,buildClerkshipSummaryMd,noteOf,notedPeriods,dropNotes\};")
        app = (ROOT / "docs/app.js").read_text(encoding="utf-8")
        edit = app[app.index("function renderFocusEdit() {"):app.index("function renderExtTracks() {")]
        self.assertEqual(edit.count("dropFocusOk("), 2, "하나 지우기 · 지난 기간 지우기 둘 다 묻는다")
        self.assertNotRegex(edit, r'\$\("fePast"\)\.onclick = \(\) => \{ saveFocus', "묻기 전에 지우지 않는다")
        ok = app[app.index("function dropFocusOk(gone) {"):app.index("// 일정 편집 칸")]
        self.assertLess(ok.index("confirm("), ok.index("dropNotes("), "확인한 뒤에만 메모를 지운다")
        core = src.split("/* <clerkship-core> */")[1].split("/* </clerkship-core> */")[0]
        out = run_js(core + """
const p={subject:'A',department:'A',from:'2026-01-02',to:'2026-01-03'};
console.log(JSON.stringify({plain:buildClerkshipSummaryMd(p,[],{}), blank:buildClerkshipSummaryMd(p,[],{},{},'  \\n'),
  noted:buildClerkshipSummaryMd(p,[],{},{},' 회진 때 물어본 것\\n둘째 줄 ')}));
""")
        need(out)
        self.assertEqual(out["plain"], out["blank"], "메모가 없으면 리포트는 전과 같다")
        self.assertNotIn("개인 메모", out["plain"])
        self.assertTrue(out["noted"].endswith("## 개인 메모\n회진 때 물어본 것\n둘째 줄"))


if __name__ == "__main__":
    unittest.main(verbosity=1)
