#!/usr/bin/env python3
"""test_lazy_bundles.py — 머리/몸 조각(2026-12-11 「UI-C」)의 약속: web_chunks.py 가 나누는 규칙 · docs/bundles.js 가 몸을
덧입히는 규칙 · 옛 앱(전부 읽기)과 새 앱(머리만)이 같은 조각에서 같은 레코드를 얻는지 · 앱 쪽 연결.

고정 입력만 쓴다 — 실제 콘텐츠(docs/q/ · content/)를 읽지 않는다.
  python pipelines/test_lazy_bundles.py
node 가 없으면(PC) JS 실행 시험은 건너뛴다 — Actions(tests.yml)에서 돈다.
PC 에서 크롬으로 돌려 보려면 MEDKOS_JS_CHROME=1(헤드리스 크롬이 같은 스크립트를 진짜 <script> 로딩으로 돌린다).
"""
from __future__ import annotations

import copy
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import web_chunks as wc  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
CHROME = [r"C:\Program Files\Google\Chrome\Application\chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"]


def _q(n, created, **kw):
    r = {"id": f"kmle-2026-{n:04d}", "exam": "kmle", "subject": "Cardiology", "created": created, "question": f"Q{n}?",
         "vignette": f"환자 {n}", "options": ["가", "나", "다", "라", "마"], "answer": 2, "objective": "cn.cardio.hf.x",
         "explanationItems": [{"k": "정답 근거", "v": f"근거 {n}"}], "explanationText": f"근거 {n}",
         "design": {"target": "diagnosis", "summary": "요약", "key": "열쇠"}, "track": "weak", "casePath": [{"node": "a"}]}
    r.update(kw)
    return r


def _recs():
    return [
        _q(33, "2026-12-02", figureImg={"src": "assets/imaging/x.png", "caption": "긴 설명", "alt": "영상"}),
        _q(32, "2026-12-01", explanationItems=[], explanationText="글 해설만 있다"),
        _q(5, "2026-11-30"),
    ]


def _concepts():
    return {
        "cn.cardio.hf.x": {"id": "cn.cardio.hf.x", "title": "심부전", "topic": "Cardiology", "objective": "목표",
                           "checks": [{"q": "질문", "a": "답", "d": ["오1", "오2", "오3"]}], "sections": [{"title": "절", "html": "<p>본문</p>"}],
                           "variants": [{"id": "cn.cardio.hf.x#v1", "of": "kmle-2026-0005", "answer": 1, "flip": True,
                                         "stem": "변형 줄기", "options": ["A", "B", "C", "D"], "explanation": "설명", "context": "맥락"}]},
        "cn.neph.aki.y": {"id": "cn.neph.aki.y", "title": "급성 신손상", "topic": "Nephrology", "objective": "목표2",
                          "checks": [], "summary": ["요약"], "variants": []},
    }


class Split(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.q = self.tmp / "docs" / "q"

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def write(self, recs=None, concepts=None):
        wc.write_array("kmle", "KMLE_CONTENT_QUESTIONS", recs if recs is not None else _recs(), source="x", script="x.py", qdir=self.q)
        wc.write_object("concepts", "MEDKOS_CONCEPTS", concepts if concepts is not None else _concepts(), source="x", script="x.py", qdir=self.q)
        return wc.read_manifest(self.q)

    def test_question_head_keeps_only_small_fields(self):
        h, b = wc.split_question(_recs()[0])
        for f in ("vignette", "options", "explanationItems", "explanationText", "type", "source"):
            self.assertNotIn(f, h)
        self.assertEqual(h["design"], {"target": "diagnosis"})                 # 약점 칸 가중(weakScore)
        self.assertEqual(h["figureImg"], {"src": "assets/imaging/x.png"})      # 사진 유무(hasFigure)
        for f in ("id", "subject", "created", "question", "answer", "objective", "track", "casePath"):
            self.assertIn(f, h)                                                # 첫 화면 · 복습 · 필기 모음 제목
        self.assertEqual(b["design"]["summary"], "요약")                       # 몸은 원래 값 그대로(덧입히면 원본)
        self.assertEqual(b["figureImg"]["caption"], "긴 설명")
        self.assertNotIn("explanationText", b)                                 # 항목 해설이 있으면 글 해설은 싣지 않는다
        h2, b2 = wc.split_question(_recs()[1])
        self.assertEqual(b2["explanationText"], "글 해설만 있다")              # 항목이 없으면 글 해설이 유일한 해설

    def test_body_keys_are_stable_id_blocks(self):
        self.assertEqual(wc.question_body_key("kmle-2026-2149"), "2026-0134")
        self.assertEqual(wc.question_body_key("kmle-2026-2144"), "2026-0134")
        self.assertEqual(wc.question_body_key("kmle-2026-2160"), "2026-0135")
        self.assertTrue(wc.question_body_key("01-1").startswith("x"))
        self.assertEqual(wc.concept_body_key("cn.cardio.hf.x"), "cardio_hf")
        self.assertEqual(wc.concept_body_key("odd"), "misc")

    def test_files_manifest_and_determinism(self):
        m = self.write()
        self.assertEqual([e[0] for e in m["kmle"]["head"]], ["q/kmle-h-2026-12.js", "q/kmle-h-2026-11.js"])
        self.assertEqual(sorted(m["kmle"]["body"]), ["kmle/2026-0000", "kmle/2026-0002"])
        self.assertEqual(list(m), ["kmle", "concepts"])                        # 읽는 순서 = ORDER
        before = {p.name: p.read_bytes() for p in self.q.iterdir()}
        self.write()
        self.assertEqual(before, {p.name: p.read_bytes() for p in self.q.iterdir()})   # 같은 입력 → 같은 바이트
        # 새 문항 하나(다음 번호)는 그 묶음 몸과 그 달 머리만 바꾼다
        m2 = self.write([_q(34, "2026-12-03")] + _recs())
        self.assertEqual(m["kmle"]["body"]["kmle/2026-0000"], m2["kmle"]["body"]["kmle/2026-0000"])
        self.assertEqual(m["kmle"]["head"][1], m2["kmle"]["head"][1])            # 지난달 머리 그대로
        self.assertNotEqual(m["kmle"]["head"][0], m2["kmle"]["head"][0])
        text = (self.q / "manifest.js").read_text(encoding="utf-8")
        self.assertIn(wc.LAZY_PREFIX, text)
        self.assertIn("window.MEDKOS_BUNDLES = (function (L)", text)             # 옛 앱용 목록
        self.assertIn("window.MEDKOS_BODY = window.MEDKOS_BODY ||", text)        # 옛 앱의 덧입히기

    def test_stale_files_and_old_manifest(self):
        self.q.mkdir(parents=True)
        (self.q / "kmle-2026-12.js").write_text("old", encoding="utf-8")       # 옛 달 통짜 조각
        (self.q / "manifest.js").write_text('window.MEDKOS_BUNDLES = {"usmle": [["q/usmle-2026-10.js", "abc"]]};\n', encoding="utf-8")
        m = self.write()
        self.assertFalse((self.q / "kmle-2026-12.js").exists())
        self.assertEqual(m["usmle"], {"head": [["q/usmle-2026-10.js", "abc"]], "body": {}})   # 옛 꼴 종류는 머리만 있는 것으로 남는다
        self.assertEqual(list(m), ["kmle", "usmle", "concepts"])

    def test_concept_head_variants_are_summaries(self):
        h, b = wc.split_concept(_concepts()["cn.cardio.hf.x"])
        self.assertEqual(h["variants"], [{"id": "cn.cardio.hf.x#v1", "of": "kmle-2026-0005", "answer": 1, "flip": True, "n": 4}])
        self.assertEqual(h["checks"][0]["d"], ["오1", "오2", "오3"])          # 30초 퀴즈가 다른 정리본의 답을 쓴다 — 머리에
        self.assertNotIn("sections", h)
        self.assertEqual(b["variants"][0]["stem"], "변형 줄기")

    # ---------- JS ----------
    def run_js(self, body: str, lazy: bool):
        """조각 + (lazy 면 bundles.js · 머리만 | 아니면 옛 앱처럼 머리 + 몸 전부)을 싣고 body 를 돈다. body 는 out(값) 을 부른다."""
        self.write()
        shutil.copy(DOCS / "bundles.js", self.tmp / "docs" / "bundles.js")
        m = wc.read_manifest(self.q)
        files = (["bundles.js"] if lazy else []) + ["q/manifest.js"] + (
            [f for k in m for f, *_ in m[k]["head"]] if lazy else [f for k in m for f in wc.files_of(k, self.q)])
        node = shutil.which("node")
        if node:
            pre = ("const fs=require('fs'),path=require('path'),vm=require('vm');globalThis.window=globalThis;"
                   f"const BASE={json.dumps(str(self.tmp / 'docs'))};"
                   "globalThis.location={href:'file:///x/',protocol:'file:'};globalThis.navigator={onLine:true};"
                   "globalThis.document={head:{appendChild(s){setTimeout(()=>{let ok=true;try{vm.runInThisContext(fs.readFileSync(path.join(BASE,s.src.split('?')[0]),'utf8'))}catch(e){ok=false}"
                   "(ok?s.onload:s.onerror)&&(ok?s.onload():s.onerror())},0)}},createElement(){return{}},getElementById(){return null}};"
                   "const out=(v)=>{console.log(JSON.stringify(v))};"
                   + "".join(f"vm.runInThisContext(fs.readFileSync(path.join(BASE,{json.dumps(f)}),'utf8'));" for f in files))
            r = subprocess.run([node, "-e", pre + "(async()=>{" + body + "})().catch(e=>{console.error(e);process.exit(1)})"],
                               capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(r.returncode, 0, r.stderr)
            return json.loads(r.stdout)
        chrome = next((c for c in CHROME if os.path.exists(c)), None)
        if not (os.environ.get("MEDKOS_JS_CHROME") and chrome):
            raise unittest.SkipTest("node 없음")
        page = self.tmp / "docs" / "t.html"
        page.write_text("<!doctype html><meta charset=utf-8><pre id=o></pre><div id=quiz><div id=options></div></div>"
                        + "".join(f'<script src="{f}"></script>' for f in files)
                        + "<script>const out=(v)=>{document.getElementById('o').textContent=JSON.stringify(v)};"
                        "(async()=>{" + body.replace("</script", "<\\/script") + "})().catch(e=>{document.getElementById('o').textContent='ERR '+e})</script>",
                        encoding="utf-8")
        r = subprocess.run([chrome, "--headless=new", "--disable-gpu", f"--user-data-dir={self.tmp / 'u'}", "--allow-file-access-from-files",
                            "--virtual-time-budget=10000", "--dump-dom", page.as_uri()], capture_output=True, text=True, encoding="utf-8", timeout=120)
        mm = re.search(r'<pre id="o">(.*?)</pre>', r.stdout, re.S)
        txt = (mm.group(1) if mm else "").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", '"').replace("&amp;", "&")
        if not txt or txt.startswith("ERR"):
            raise AssertionError(txt or r.stderr[-2000:])
        return json.loads(txt)

    def expected(self):
        out = copy.deepcopy(_recs())
        for r in out:
            if r.get("explanationItems"):
                r.pop("explanationText")
        return out

    def test_old_app_reads_everything_and_gets_full_records(self):
        got = self.run_js("const strip=(x)=>JSON.parse(JSON.stringify(x,(k,v)=>k==='_b'?undefined:v));"
                          "out({q: strip(KMLE_CONTENT_QUESTIONS), c: strip(MEDKOS_CONCEPTS)});", lazy=False)
        self.assertEqual(got["q"], self.expected())
        self.assertEqual(got["c"], _concepts())

    def test_new_app_merges_bodies_on_demand(self):
        got = self.run_js("""
          const L = MEDKOS_LAZY, Q = KMLE_CONTENT_QUESTIONS, q = Q[0], v = {isVariant: true, objective: 'cn.cardio.hf.x', ofQ: Q[2]};
          const r = {mode: L.mode(), before: [L.ready(q), 'options' in q, L.conceptReady('cn.cardio.hf.x'), L.ready(v)]};
          const e0 = MEDKOS_LAZY_BUNDLES.kmle.body['kmle/2026-0000'], f0 = e0[0];
          e0[0] = 'q/missing.js';                                    // 못 받는 조각 → 거부(조용히 빈 문항이 되지 않는다)
          try { await L.ensureQ(Q[2]); r.err = ''; } catch (e) { r.err = String(e.message || e); }
          r.afterFail = L.ready(Q[2]);
          e0[0] = f0;                                                // 다시 시도하면 받는다
          await L.ensureQ(q);
          r.after = [L.ready(q), q.options.length, q.design.summary, q.figureImg.caption, Q[1].vignette, Q[2].options === undefined];
          await L.ensureQ(v);
          r.variant = [L.ready(v), MEDKOS_CONCEPTS['cn.cardio.hf.x'].variants[0].stem, MEDKOS_CONCEPTS['cn.cardio.hf.x'].sections.length];
          await new Promise((res) => setTimeout(res, 50));
          r.ofq = Q[2].vignette;                                      // 변형의 원래 문항은 미리 받기(opt)
          try { await L.ensureConcept('nope'); r.unknownOk = true; } catch (e) { r.unknownOk = false; }
          const strip = (x) => JSON.parse(JSON.stringify(x, (k, val) => k === '_b' ? undefined : val));
          r.q0 = strip(Q[0]);
          out(r);""", lazy=True)
        self.assertEqual(got["mode"], "lazy")
        self.assertEqual(got["before"], [False, False, False, False])
        self.assertTrue(got["err"])
        self.assertFalse(got["afterFail"])
        self.assertEqual(got["after"], [True, 5, "요약", "긴 설명", "환자 32", True])   # 같은 묶음(0002)의 32번은 함께, 다른 묶음은 아직
        self.assertEqual(got["variant"], [True, "변형 줄기", 1])
        self.assertEqual(got["ofq"], "환자 5")
        self.assertTrue(got["unknownOk"])
        self.assertEqual(got["q0"], self.expected()[0])                       # 덧입힌 뒤 = 원래 레코드


class Wiring(unittest.TestCase):
    """읽는 쪽 연결 — index.html · sw.js · app.js · learn.js · ink.js."""

    def test_index_loads_bundles_before_manifest_and_heads_only(self):
        html = (DOCS / "index.html").read_text(encoding="utf-8")
        a, b = html.index('<script src="bundles.js'), html.index('<script src="q/manifest.js"></script>')
        self.assertLess(a, b)
        self.assertIn('L && L[k[0]] ? L[k[0]].head : B[k[0]]', html)           # 새 목록이면 머리만, 옛 목록이면 전부
        self.assertIn('typeof MEDKOS_LAZY === "object" ? window.MEDKOS_LAZY_BUNDLES : null', html)   # bundles.js 를 못 읽으면 전부

    def test_service_worker_and_shell(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        self.assertIn('"./bundles.js"', sw)
        self.assertIn('{ cache: "no-cache" }', sw)                              # 목록은 HTTP 캐시를 거치지 않는다
        js = (DOCS / "bundles.js").read_text(encoding="utf-8")
        self.assertIn('var CHUNKS = "medkos-chunks-v1";', js)
        self.assertIn('const CHUNKS = "medkos-chunks-v1";', sw)                 # 오프라인 채우기가 같은 캐시를 본다

    def test_app_waits_for_bodies_before_drawing(self):
        app = (DOCS / "app.js").read_text(encoding="utf-8")
        a = app.index("function renderQuestion()")
        self.assertIn("MEDKOS_LAZY.readyQ(deck, pos, renderQuestion)", app[a:a + 600])
        self.assertIn("(v && v.n)", app)                                       # 머리의 변형(보기 수만)도 덱에 든다
        self.assertIn("MEDKOS_LAZY.onBody(", app)
        learn = (DOCS / "learn.js").read_text(encoding="utf-8")
        for fn in ("function renderConcept(", "function renderVariant("):
            i = learn.index(fn)
            self.assertIn("MEDKOS_LAZY.waitConcept(", learn[i:i + 500])
        ink = (DOCS / "ink.js").read_text(encoding="utf-8")
        i = ink.index("async function open(exam, id, opts)")
        self.assertIn("MEDKOS_LAZY.ensureDoc(", ink[i:i + 900])


if __name__ == "__main__":
    unittest.main(verbosity=1)
