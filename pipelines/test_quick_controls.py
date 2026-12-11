"""빠른 풀이 조작(2026-12-11 UI-A) — 문항 화면 키보드 · 아래 고정 줄 · 덱 끝 요약 · 좁은 화면 아래 탭.

  python pipelines/test_quick_controls.py
고정 픽스처만 쓴다(실제 콘텐츠 · 기록을 읽지 않는다). node 가 없으면(PC) JS 덩이 실행 시험은 건너뛴다 — Actions(tests.yml)에서 돈다.
PC 에서 크롬으로 돌려 보려면 MEDKOS_JS_CHROME=1(헤드리스 크롬이 node 대신 같은 스크립트를 돌린다).
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
APP = (DOCS / "app.js").read_text(encoding="utf-8")
INDEX = (DOCS / "index.html").read_text(encoding="utf-8")
CSS = (DOCS / "style.css").read_text(encoding="utf-8")
INK = (DOCS / "ink.js").read_text(encoding="utf-8")
CHROME = [r"C:\Program Files\Google\Chrome\Application\chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"]


def block(name: str) -> str:
    a, b = APP.index(f"/* <{name}>"), APP.index(f"/* </{name}> */")
    return APP[a:b]


def run_js(script: str):
    """script 는 console.log(JSON) 한 번으로 결과를 낸다. node → (선택) 헤드리스 크롬 → 없으면 None."""
    node = shutil.which("node")
    if node:
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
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


KEYS = block("quick-keys")
SUM = block("deck-summary")

# 기본 상태: 문항 화면 · 막는 것 없음 · 채점 전 · 보기 5개 · 첫 문항 아님 · 칩 보임
BASE = {"quiz": True, "blocked": False, "focusBtn": False, "graded": False, "nOpts": 5, "hasPrev": True, "canNext": False, "chips": True}
GRADED = dict(BASE, graded=True, canNext=True, chips=False)


def k(key, code="", **kw):
    return {"key": key, "code": code, **kw}


class Wiring(unittest.TestCase):
    """node 없이 보는 것 — 덩이는 DOM 을 쓰지 않는다 · 단추 id(필기장이 쓴다) · 화면 연결."""

    def test_blocks_are_pure(self):
        for b in (KEYS, SUM):
            b = re.sub(r"/\*.*?\*/", "", b, flags=re.S)                  # 머리 설명 글은 빼고 코드만
            for bad in ("$(", "document", "window", "localStorage", "LEARN", "innerHTML"):
                self.assertNotIn(bad, b)

    def test_ink_contract_kept(self):
        # 필기장(ink.js)은 #nextBtn 의 hidden 으로 「다음이 있나」를 보고, #quitBtn 앞에 「펜으로 풀기」를 끼우고, #options .opt 를 누른다
        for id_ in ('id="nextBtn"', 'id="prevBtn"', 'id="quitBtn"', 'id="options"'):
            self.assertIn(id_, INDEX)
        self.assertIn('nb.classList.contains("hidden")', INK)
        self.assertIn('getElementById("quitBtn")', INK)
        self.assertIn('hide($("nextBtn"));', APP)                      # 채점 전에는 진짜 다음 단추는 숨고 흐린 자리표만
        self.assertIn('id="nextGhost"', INDEX)
        self.assertRegex(INDEX, r'id="nextGhost"[^>]*disabled')

    def test_keyboard_uses_existing_paths(self):
        self.assertIn('document.addEventListener("keydown", onQuickKey);', APP)
        self.assertRegex(APP, r"btn\.click\(\);\s+// 보기를 누른 것과 같다\(grade\)")
        self.assertIn('$("nextBtn").click()', APP)
        for sel in (".zoom:not(.hidden)", ".ink-ov:not(.hidden)", ".ink-login:not(.hidden)", ".ink-list:not(.hidden)", "dialog[open]"):
            self.assertIn(sel, APP)
        self.assertIn('"ink-open"', APP)
        self.assertIn("isContentEditable", APP)

    def test_bottom_bar_and_tabs_css(self):
        self.assertIn(".quiz-nav{position:fixed; left:0; right:0; bottom:0;", CSS)
        self.assertIn("env(safe-area-inset-bottom)", CSS[CSS.index(".quiz-nav{position:fixed"):])
        self.assertIn("@media (pointer:coarse){ .qk-help{display:none} }", CSS)
        self.assertIn("body:has(#quiz:not(.hidden)) .tabbar{display:none}", CSS)
        self.assertIn("@media (max-width:640px){", CSS)
        self.assertIn('id="tabbar"', INDEX)
        for t in ("tabQuiz", "tabReview", "tabShelf", "tabAnalytics", "tabMore", "tabReviewN"):
            self.assertIn(f'id="{t}"', INDEX)

    def test_summary_wiring(self):
        f = APP[APP.index("function finish() {"):APP.index("/* ---------- 단일 문항")]
        self.assertTrue(f.split("{", 1)[1].lstrip().startswith("syncSoon();"))   # 덱 끝 첫 줄은 그대로
        self.assertIn("deckSummary(items, events, sched, todayStr())", f)
        self.assertIn("renderReview(b.getAttribute(\"data-sum-concept\"))", f)
        self.assertIn('id="todayAgainBtn"', INDEX)
        self.assertNotIn("👏", f)                                        # 사실만 — 칭찬 · 이모지 없음


class QuickKeys(unittest.TestCase):
    def run_cases(self, cases):
        return need(run_js(KEYS + f";const C={json.dumps(cases)};console.log(JSON.stringify(C.map(c=>quickKey(c[0],c[1]))));"))

    def test_table(self):
        cases = [
            (k("1", "Digit1"), BASE, "pick:0"),
            (k("5", "Digit5"), BASE, "pick:4"),
            (k("End", "Numpad1"), BASE, "pick:0"),            # 숫자패드(NumLock 꺼짐에도 code 로)
            (k("3", "Numpad3"), BASE, "pick:2"),
            (k("5", "Digit5"), dict(BASE, nOpts=4), ""),       # 보기가 4개면 5 는 없다
            (k("6", "Digit6"), dict(BASE, nOpts=9), ""),       # 5 넘는 숫자는 안 받는다
            (k("1", "Digit1"), GRADED, ""),                    # 채점한 문항에서 숫자는 무시
            (k("Enter", "Enter"), BASE, ""),                   # 채점 전 Enter — 건너뛰기는 원래 없다
            (k("Enter", "Enter"), GRADED, "next"),
            (k("Enter", "NumpadEnter"), GRADED, "next"),
            (k("Enter", "Enter"), dict(GRADED, focusBtn=True), ""),   # 단추에 초점 — Enter 는 그 단추 몫
            (k("ArrowRight", "ArrowRight"), GRADED, "next"),
            (k("ArrowRight", "ArrowRight"), BASE, ""),
            (k("ArrowLeft", "ArrowLeft"), BASE, "prev"),
            (k("ArrowLeft", "ArrowLeft"), dict(BASE, hasPrev=False), ""),
            (k("q", "KeyQ"), BASE, "conf:3"),
            (k("ㅈ", "KeyW"), BASE, "conf:2"),                 # 한글 자판
            (k("e", "KeyE"), BASE, "conf:1"),
            (k("q", "KeyQ"), dict(BASE, chips=False), ""),     # 칩이 안 보이면(꺼 둠 · 채점 뒤) 무시
            (k("?", "Slash", shift=True), BASE, "help"),
            (k("?", "Slash", shift=True), GRADED, "help"),
            (k("1", "Digit1", shift=True), BASE, ""),
            (k("x", "KeyX"), BASE, ""),
        ]
        got = self.run_cases([[a, b] for a, b, _ in cases])
        self.assertEqual(got, [c[2] for c in cases])

    def test_blockers(self):
        ev = k("1", "Digit1")
        blocked = [
            dict(BASE, blocked=True),                          # 입력 칸 초점 · 필기장 · 겹침 창
            dict(BASE, quiz=False),                            # 문항 화면이 아니다
        ]
        mods = [dict(ev, ctrl=True), dict(ev, alt=True), dict(ev, meta=True), dict(ev, composing=True),
                dict(ev, key="Process"), dict(ev, repeat=True)]
        got = self.run_cases([[ev, s] for s in blocked] + [[m, BASE] for m in mods]
                             + [[k("Enter", "Enter", repeat=True), GRADED], [k("?", "Slash", shift=True), dict(BASE, blocked=True)]])
        self.assertEqual(got, [""] * (len(blocked) + len(mods) + 2))


class DeckSummary(unittest.TestCase):
    def test_counts_groups_time_conf_schedule(self):
        items = [
            {"qid": "q1", "objective": "cn.a", "answered": True, "ok": True},
            {"qid": "q2", "objective": "cn.b", "answered": True, "ok": False},
            {"qid": "q3", "objective": "cn.a", "answered": True, "ok": False},
            {"qid": "q4", "objective": "cn.b", "answered": True, "ok": False},
            {"qid": "q5", "objective": None, "answered": True, "ok": False},
            {"qid": "q6", "objective": "cn.c", "answered": False, "ok": False},
        ]
        a = lambda eid, qid, t, ok, **kw: {"eid": eid, "kind": "answer", "qid": qid, "t": t, "ok": ok, **kw}
        events = [
            a("e0", "q2", "2026-12-01T01:00:00Z", False, ms=999999, conf=1),   # 옛 풀이 — 마지막 것만 쓴다
            a("e1", "q1", "2026-12-11T01:00:00Z", True, ms=30000),
            a("e2", "q2", "2026-12-11T01:01:00Z", False, ms=45000, conf=3),
            a("e3", "q3", "2026-12-11T01:02:00Z", False, conf=2),               # 시간 없음
            a("e4", "q4", "2026-12-11T01:03:00Z", False, ms=15000, conf=3),
            a("e5", "q5", "2026-12-11T01:04:00Z", False, ms=10000),
            {"eid": "v1", "kind": "view", "qid": "q1", "t": "2026-12-11T01:05:00Z", "ms": 77777},
            a("e9", "zz", "2026-12-11T01:06:00Z", False, ms=5000, conf=3),      # 덱 밖
        ]
        sched = {"cn.a": {"due": "2026-12-12"}, "cn.b": {"due": "2026-12-10"}, "cn.c": {"due": "2026-12-18"},
                 "cn.d": {"due": "2026-12-19"}, "cn.e": {"due": ""}, "q:q5": {"due": "2026-12-12"}}
        out = need(run_js(SUM + f";console.log(JSON.stringify({{s:deckSummary({json.dumps(items)},{json.dumps(events)},{json.dumps(sched)},'2026-12-11'),"
                                 "e:deckSummary([],null,null,'2026-12-11'),d1:fmtDur(45000),d2:fmtDur(750000),d3:fmtDur(120000),p:dayPlus('2026-12-31',1)}));"))
        s = out["s"]
        self.assertEqual((s["n"], s["ok"], s["wrong"]), (5, 1, 4))
        self.assertEqual((s["msSum"], s["msN"]), (100000, 4))
        self.assertEqual(s["groups"], [{"objective": "cn.b", "qids": ["q2", "q4"]}, {"objective": "cn.a", "qids": ["q3"]},
                                       {"objective": None, "qids": ["q5"]}])
        self.assertEqual(s["confWrong"], ["q2", "q4"])
        self.assertEqual((s["tomorrow"], s["week"]), (3, 4))       # 내일까지(밀린 것 포함) 3 · 7일 안 4(12-19 는 밖)
        self.assertEqual(out["e"], {"n": 0, "ok": 0, "wrong": 0, "msSum": 0, "msN": 0, "groups": [], "confWrong": [], "tomorrow": 0, "week": 0})
        self.assertEqual((out["d1"], out["d2"], out["d3"], out["p"]), ("45초", "12분 30초", "2분", "2027-01-01"))

    def test_inputs_not_mutated(self):
        out = need(run_js(SUM + ";const ev=[{kind:'answer',qid:'a',t:'1',ok:false,ms:5}];const it=[{qid:'a',answered:true,ok:false,objective:'o'}];"
                                "const sc={o:{due:'2026-12-12'}};const before=JSON.stringify([ev,it,sc]);deckSummary(it,ev,sc,'2026-12-11');"
                                "console.log(JSON.stringify(before===JSON.stringify([ev,it,sc])));"))
        self.assertTrue(out)


if __name__ == "__main__":
    unittest.main(verbosity=2)
