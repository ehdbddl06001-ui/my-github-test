#!/usr/bin/env python3
"""test_web_chunks.py — 문항 · 정리본 번들 조각(web_chunks.py)과 그것을 읽는 쪽(index.html · sw.js)의 약속.

고정 입력만 쓴다 — 실제 콘텐츠(docs/q/ · content/)를 읽지 않는다.
사용: python pipelines/test_web_chunks.py
"""
from __future__ import annotations

import json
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


def _recs():
    return [
        {"id": "k5", "created": "2026-12-02", "t": "다섯"},
        {"id": "k4", "created": "2026-12-01", "t": "넷"},
        {"id": "k3", "created": "2026-11-30", "t": "셋"},
        {"id": "k2", "created": "", "t": "날짜 없음"},
        {"id": "k1", "created": "2026-11-01", "t": "하나"},
    ]


class PaperIndexes(unittest.TestCase):
    def test_paper_workflows_refresh_both_indexes(self):
        for name in ("scrape-papers.yml", "landmark-papers.yml"):
            y = (ROOT / ".github" / "workflows" / name).read_text(encoding="utf-8")
            self.assertRegex(y, r"python pipelines/export_concepts_web\.py\s+python pipelines/export_search_web\.py\s")
            add = next(line.split() for line in y.splitlines() if line.strip().startswith("git add content/papers"))
            for path in ("docs/search-index.js", "docs/whatsnew-index.js"):
                self.assertIn(path, add)

    def test_paper_ids_match_even_at_equal_counts(self):
        from export_search_web import check_paper_ids
        papers = [{"id": "A"}, {"id": "B"}]
        sky = {"nodes": [dict(p, kind="paper") for p in papers] + [{"kind":"lens"}]}
        idx = {"docs": [dict(p, type="paper") for p in reversed(papers)]}
        self.assertEqual(check_paper_ids(papers, sky, idx, idx), 2)
        for docs in ([], [idx["docs"][0]]*2):
            with self.assertRaises(ValueError):
                check_paper_ids(papers, sky, idx, {"docs":docs})


class Chunks(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.q = self.tmp / "docs" / "q"

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def write(self, recs, **kw):
        return wc.write_array("kmle", "KMLE_CONTENT_QUESTIONS", recs, source="x", script="x.py", qdir=self.q, **kw)

    def test_array_is_split_by_month_in_first_seen_order(self):
        entries = self.write(_recs())["head"]                                       # 머리 조각(2026-12-11 — 몸은 test_lazy_bundles)
        self.assertEqual([e[0] for e in entries], ["q/kmle-h-2026-12.js", "q/kmle-h-2026-11.js", "q/kmle-h-undated.js"])
        self.assertEqual(wc.read_manifest(self.q)["kmle"]["head"], entries)
        body = (self.q / "kmle-h-2026-11.js").read_text(encoding="utf-8")
        self.assertIn("window.KMLE_CONTENT_QUESTIONS = (window.KMLE_CONTENT_QUESTIONS || []).concat(", body)
        self.assertIn('"k3"', body)
        self.assertIn('"k1"', body)
        self.assertNotIn('"k2"', body)

    def test_unchanged_month_keeps_its_hash_and_file(self):
        before = {e[0]: e[1] for e in self.write(_recs())["head"]}
        mtime = (self.q / "kmle-h-2026-11.js").stat().st_mtime_ns
        after = {e[0]: e[1] for e in self.write([{"id": "k6", "created": "2026-12-03"}] + _recs())["head"]}
        self.assertEqual(before["q/kmle-h-2026-11.js"], after["q/kmle-h-2026-11.js"])     # 지난달은 그대로 → 다시 받지 않는다
        self.assertNotEqual(before["q/kmle-h-2026-12.js"], after["q/kmle-h-2026-12.js"])  # 이번 달만 새 주소
        self.assertEqual((self.q / "kmle-h-2026-11.js").stat().st_mtime_ns, mtime)      # 파일도 다시 쓰지 않는다

    def test_stale_chunks_are_removed_and_other_kinds_survive(self):
        self.write(_recs())
        wc.write_array("usmle", "USMLE_QUESTIONS", [{"id": "u1", "created": "2026-10-01"}], source="x", script="x.py", qdir=self.q)
        self.write([r for r in _recs() if r["created"].startswith("2026-12")])
        self.assertFalse((self.q / "kmle-h-2026-11.js").exists())
        self.assertFalse((self.q / "kmle-h-undated.js").exists())
        self.assertTrue((self.q / "usmle-h-2026-10.js").exists())                     # 다른 종류의 조각은 건드리지 않는다
        m = wc.read_manifest(self.q)
        self.assertEqual(list(m), ["kmle", "usmle"])                                  # 읽는 순서는 ORDER
        self.assertEqual(len(m["kmle"]["head"]), 1)

    def test_legacy_bundle_is_removed_only_after_chunks_exist(self):
        legacy = self.tmp / "docs" / "questions_kmle_content.js"
        legacy.parent.mkdir(parents=True)
        legacy.write_text("window.KMLE_CONTENT_QUESTIONS = [];\n", encoding="utf-8")
        with self.assertRaises(ValueError):                                           # 조각을 못 쓰면 옛 파일은 남는다
            wc._write("kmle", [("../bad", "x")], [], self.q, legacy)
        self.assertTrue(legacy.exists())
        self.write(_recs(), legacy=legacy)
        self.assertFalse(legacy.exists())

    def test_object_is_split_by_id_prefix(self):
        data = {"cn.cardio.a.x": {"id": "cn.cardio.a.x"}, "cn.cardio.b.y": {"id": "cn.cardio.b.y"},
                "cn.neph.c.z": {"id": "cn.neph.c.z"}, "odd": {"id": "odd"}}
        entries = wc.write_object("concepts", "MEDKOS_CONCEPTS", data, source="x", script="x.py", qdir=self.q)["head"]
        self.assertEqual([e[0] for e in entries],
                         ["q/concepts-h-cardio.js", "q/concepts-h-neph.js", "q/concepts-h-misc.js"])
        body = (self.q / "concepts-h-cardio.js").read_text(encoding="utf-8")
        self.assertIn("window.MEDKOS_CONCEPTS = Object.assign(window.MEDKOS_CONCEPTS || {}, ", body)

    def test_chunks_rebuild_the_same_list_in_a_browser_like_run(self):
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        recs = _recs()
        self.write(recs)
        data = {"cn.cardio.a.x": {"id": "cn.cardio.a.x"}, "cn.neph.c.z": {"id": "cn.neph.c.z"}}
        wc.write_object("concepts", "MEDKOS_CONCEPTS", data, source="x", script="x.py", qdir=self.q)
        script = ("const window = globalThis;" + (self.q / "manifest.js").read_text(encoding="utf-8")
                  + wc.read_chunks("kmle", self.q) + wc.read_chunks("concepts", self.q)
                  + "console.log(JSON.stringify({q: window.KMLE_CONTENT_QUESTIONS, c: window.MEDKOS_CONCEPTS}));")
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual([x["id"] for x in out["q"]], ["k5", "k4", "k3", "k1", "k2"])  # 달끼리 모이고 달 안의 순서는 그대로
        self.assertEqual(out["q"][2]["t"], "셋")                                       # 한글이 깨지지 않는다
        self.assertEqual(out["c"], data)


class Wiring(unittest.TestCase):
    """읽는 쪽 — index.html 의 조각 읽기와 sw.js 의 캐시 규칙."""

    def test_index_reads_manifest_then_chunks_with_legacy_fallback(self):
        html = (DOCS / "index.html").read_text(encoding="utf-8")
        a = html.index('<script src="q/manifest.js"></script>')
        b = html.index("window.MEDKOS_BUNDLES || {}")
        c = re.search(r'<script src="app\.js(\?v=\d+)?"></script>', html).start()
        self.assertLess(a, b)
        self.assertLess(b, c)                                                         # app.js 보다 먼저 다 실린다
        for kind, legacy in (("kmle", "questions_kmle_content.js"), ("usmle", "questions_usmle.js"),
                             ("imaging", "questions_imaging.js"), ("concepts", "concepts.js")):
            self.assertIn(f'["{kind}", "{legacy}"]', html)                            # 목록에 없는 종류는 옛 파일로
        self.assertEqual(tuple(re.findall(r'\["(\w+)", "[\w.]+\.js"\]', html[b:c])), wc.ORDER)   # 읽는 순서 = 쓰는 순서
        self.assertIn('"?h=" + f[1]', html)

    def test_service_worker_keeps_chunks_across_versions(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        self.assertIn('const CHUNKS = "medkos-chunks-v1";', sw)
        self.assertIn("k !== VERSION && k !== CHUNKS", sw)                            # 앱 버전을 올려도 조각 캐시는 남는다
        self.assertIn(r"q\/manifest\.js|", sw)                                        # 목록은 network-first(새 자료 토스트)
        self.assertIn('CHUNK_RE.test(url.pathname) && url.searchParams.has("h")', sw)
        self.assertIn("async function chunkFirst(req)", sw)

    def test_whatsnew_uses_lightweight_index_and_ci_watches_css(self):
        wn_html = (DOCS / "whatsnew.html").read_text(encoding="utf-8")
        self.assertIn('<script src="whatsnew-index.js"></script>', wn_html)
        self.assertNotIn('src="search-index.js"', wn_html)
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        self.assertIn(r"whatsnew-index\.js|", sw)
        tests_yml = (ROOT / ".github" / "workflows" / "tests.yml").read_text(encoding="utf-8")
        self.assertIn('"docs/*.css"', tests_yml)
        wn_idx = DOCS / "whatsnew-index.js"
        if wn_idx.exists():
            text = wn_idx.read_text(encoding="utf-8")
            self.assertNotIn('"text":', text)
            self.assertNotIn('"snippet":', text)


class WhatsNew(unittest.TestCase):
    def test_heading_and_hash(self):
        import export_search_web as ex
        doc = ex.Doc(ROOT / "fixture.md", dict(id="one", type="paper", date="2026-01-02"), "# One\n# Two")
        news = lambda: ex.build_whatsnew_record(ex.build_record(doc))
        row = news()
        self.assertEqual(row["subtopic"], "One")
        self.assertEqual(row["updated"], "2026-01-02")
        self.assertRegex(row["hash"], "^[a-f0-9]{8}$")
        self.assertFalse({"text", "snippet"} & row.keys())
        doc.body = "# One  \r\n# Two\n"
        self.assertEqual(news(), row)
        doc.meta["topic"] = "topic"
        self.assertNotEqual(news()["hash"], row["hash"])
        doc.body = "## Title\nPaper title\n## Abstract\nbody"
        self.assertEqual(news()["subtopic"], "Paper title")

    def test_seen(self):
        src = (DOCS / "whatsnew-app.js").read_text(encoding="utf-8")
        core = src.split("/* <wn-core> */")[1].split("/* </wn-core> */")[0]
        subprocess.run(["node", "-e", core + """
const a=require('assert'),today='2026-01-02',d={date:today,id:'a',hash:'v1'};
for(const s of [migrateSeen(today,[d]),migrateSeen(JSON.stringify(markSeen([d],today)),[])]) {
 a.equal(whatsnewStatus(d,s,today),'');
 a.equal(whatsnewStatus({...d,id:'b'},s,today),'NEW');
 a.equal(whatsnewStatus({...d,hash:'v2'},s,'2026-03-04'),'UPDATED');
}
a.equal(whatsnewStatus(d,migrateSeen('{',[]),'2026-01-09'),'');
"""], check=True)


if __name__ == "__main__":
    unittest.main(verbosity=1)
