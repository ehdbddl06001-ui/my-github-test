#!/usr/bin/env python3
"""test_constellation.py — 「🌌 지식 성좌 · 추론 마인드맵」(export_constellation_web.py → docs/constellation.html) 회귀 시험.

보는 것(고정 픽스처 — 실제 content/ 를 훑지 않는다):
  1. 논문 ↔ 논문 TF-IDF 유사도가 결정론인가, 근거 문자열(why)이 공유 핵심어 + 점수로 나오는가.
  2. 좌표가 같은 입력 · 뒤섞은 입력에서 같고 NaN · Inf 가 없는가.
  3. 사실 엣지와 가설 엣지가 섞이지 않는가 · 추론 마인드맵 계약 위반(없는 id · 저장소에 없는 PMID · 빠진 절 · confidence high)을 막는가.
  4. 화면 배선: theme.js → style.css 순서 · sw.js VERSION/SHELL/DATA_RE · 모든 화면의 탭 · 색 값 금지 · publish/워크플로 연결.
  5. tracks-sync.js 의 constellation 영역 병합(교환 · 멱등 · 묘비 · 옛 상태 호환)과 3D 엔진의 순수 계산(node).
node 가 없으면(PC) JS 실행 시험은 건너뛰고 Actions(tests.yml)에서 돈다.
"""
from __future__ import annotations

import copy
import json
import math
import random
import re
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DOCS = ROOT / "docs"
sys.path.insert(0, str(HERE))

import export_constellation_web as C  # noqa: E402

COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(")
UI_FILES = ("constellation.css", "constellation-3d.js", "constellation-app.js")
NAV_PAGES = ("index.html", "papers.html", "search.html", "whatsnew.html", "ailab.html", "research.html",
             "ailab-basics.html", "atlas3d.html", "genomics.html", "constellation.html")


def paper(pid, topic, title, abstract, pmid, **kw):
    return dict({"id": pid, "topic": topic, "title": title, "abstract": abstract, "journal": "Test J", "pmid": pmid,
                 "pubdate": "2026-10-01", "date": "2026-10-02", "tags": ["scraped"]}, **kw)


RS_BODY = """
## 중심 물음

회귀 빈맥은 끊기지 않고 도는 길이다. 무엇이 그 길을 정하는가.

## 6대 렌즈 확장

### 위상수학

정리본 `cn.cardio.reentry.circuit` 에서 출발한다. `paper-2026-0001` 은 큰 회귀 회로를 보고했다.

### 동역학·제어

흥분 간극은 고리가 돌 여유다. `cn.pharm.sodium-channel.qrs` 참고.

## 논문·개념 연결 근거

- `cn.cardio.reentry.circuit` — 회귀의 조건.
- `paper-2026-0001` (PMID 40000001) — 재시술 환자의 빈맥 회로.

## 검증 안 된 추측(가설 가지)

- **[위상수학]** 체표 심전도로 고리의 수를 셀 수 있을까.
- **[동역학·제어]** 빈맥 직전에 RR 요동이 커질까.

## 스레드

### Claude · 2026-12-11

두 렌즈가 한 문장에서 갈라졌습니다. 어느 쪽을 먼저 재 보고 싶은가요?
"""


def rs_meta(**kw):
    return dict({"id": "rs-2026-0001", "type": "reasoning", "kind": "map", "topic": "Cardiology", "subtopic": "부정맥은 회로다",
                 "seed_ids": ["cn.cardio.reentry.circuit", "paper-2026-0001"], "lenses": ["topology", "dynamics"],
                 "status": "exploring", "date": "2026-12-11", "updated": "2026-12-11", "confidence": "medium", "tags": ["reentry"]}, **kw)


def fixture() -> dict:
    papers = [
        paper("paper-2026-0001", "Cardiology", "Atrial tachycardia recurrence after pulsed field ablation",
              "Pulmonary vein isolation using pulsed field ablation for atrial fibrillation. Macro-reentrant atrial tachycardia circuits after pulsed field ablation.", "40000001"),
        paper("paper-2026-0002", "Cardiology", "Pulsed field ablation versus cryoballoon for atrial fibrillation",
              "Pulsed field ablation and cryoballoon pulmonary vein isolation were compared for atrial fibrillation recurrence.", "40000002", landmark=True, citations=320),
        paper("paper-2026-0003", "Infectious Disease", "Carbapenemase-producing Klebsiella pneumoniae plasmid transmission",
              "Carbapenemase genes on IncF plasmid spread between Klebsiella pneumoniae isolates; plasmid transmission network analysis.", "40000003"),
        paper("paper-2026-0004", "Infectious Disease", "Plasmid transmission of carbapenemase genes in Enterobacterales",
              "Whole genome sequencing of carbapenemase-producing Enterobacterales showed plasmid transmission and Klebsiella pneumoniae clonal spread.", "40000004"),
        paper("paper-2026-0005", "Nephrology", "Bayesian dose finding for tacrolimus in kidney transplant recipients",
              "A Bayesian estimator of tacrolimus exposure in kidney transplant recipients.", "40000005"),
        paper("paper-2026-0006", "Pediatrics", "Growth hormone therapy and final height in idiopathic short stature",
              "Children with idiopathic short stature received growth hormone therapy; final height improved.", "40000006"),
    ]
    concepts = {
        "cn.cardio.reentry.circuit": {"id": "cn.cardio.reentry.circuit", "type": "concept", "topic": "Cardiology", "title": "회귀 — 회로가 파장보다 길어야 돈다",
                                      "condition": "회귀(reentry)", "date": "2026-11-09", "roots": ["cn.pharm.sodium-channel.qrs"]},
        "cn.pharm.sodium-channel.qrs": {"id": "cn.pharm.sodium-channel.qrs", "type": "concept", "layer": "basic", "topic": "Pharmacology",
                                        "title": "나트륨 통로 차단 — QRS 가 넓어진다", "date": "2026-11-09"},
        "cn.id.cre.carbapenemase": {"id": "cn.id.cre.carbapenemase", "type": "concept", "topic": "Infectious Disease", "title": "CRE — 카바페넴분해효소",
                                    "date": "2026-11-10"},
    }
    return {
        "papers": papers,
        "concepts": concepts,
        "genomics": [
            {"id": "genomics-ch17", "kind": "chapter", "chapter": 17, "subtopic": "유전체는 어떻게 바뀌는가", "status": "outline", "problems": ["genomics-p04"]},
            {"id": "genomics-p04", "kind": "problem", "subtopic": "내성과 종양 진화의 확률", "status": "open", "area": ["확률과정", "분지 과정"], "chapters": ["genomics-ch17"]},
        ],
        "basics": [
            {"id": "ailab-basics-40", "kind": "basics", "subtopic": "DNA 의 꼬임", "stage": 7, "group": "위상수학"},
            {"id": "ailab-basics-45", "kind": "basics", "subtopic": "잭팟 분포", "stage": 7, "group": "확률과정", "deep": "genomics-p04"},
            {"id": "ailab-basics-01", "kind": "basics", "subtopic": "픽셀과 배열", "stage": 1, "group": "기초"},
        ],
        "prep": [{"id": "paper-prep-04", "kind": "paper-prep", "subtopic": "트랙 4 — 유전체", "track": 4, "genomics_links": ["genomics-p04"]}],
        "structbio": [],
        "reasoning": [{"meta": rs_meta(), "body": RS_BODY, "name": "rs-2026-0001.md"}],
        "related": {"concepts": {"cn.id.cre.carbapenemase": [{"id": "paper-2026-0003", "how": "t", "term": "carbapenemase"}]}},
    }


class Similarity(unittest.TestCase):
    def test_similar_pairs_and_why(self):
        edges = C.similar_papers(fixture()["papers"])
        pairs = {(e["a"], e["b"]) for e in edges}
        self.assertIn(("paper-2026-0001", "paper-2026-0002"), pairs)
        self.assertIn(("paper-2026-0003", "paper-2026-0004"), pairs)
        self.assertFalse(any("paper-2026-0006" in p for p in pairs), "겹치는 낱말이 없는 논문은 잇지 않는다")
        for e in edges:
            self.assertEqual((e["kind"], e["rel"]), ("fact", "sim"))
            self.assertLess(e["a"], e["b"])
            self.assertGreaterEqual(e["score"], C.SIM_MIN)
            self.assertGreaterEqual(len(e["terms"]), C.SIM_SHARED_MIN)
            self.assertRegex(e["why"], r"^공유 핵심어 .+ · .+ \(유사도 0\.\d\d\)$")
            self.assertTrue(all(t in e["why"] for t in e["terms"]))

    def test_deterministic_and_order_free(self):
        papers = fixture()["papers"]
        base = C.similar_papers(papers)
        self.assertEqual(base, C.similar_papers(copy.deepcopy(papers)))
        shuffled = papers[:]
        random.Random(7).shuffle(shuffled)
        self.assertEqual(base, C.similar_papers(shuffled))

    def test_stopwords_and_phrases(self):
        counts = C.term_counts("Pulsed field ablation of the atrium", "Results: the study showed ablation.")
        self.assertIn("pulsed field", counts)
        self.assertNotIn("the", counts)
        self.assertNotIn("results", counts)
        self.assertNotIn("ablation atrium", counts, "불용어를 사이에 둔 두 낱말은 구로 잇지 않는다")
        self.assertEqual(counts["ablation"], C.TITLE_WEIGHT + 1)


class Layout(unittest.TestCase):
    def test_coordinates_reproducible_and_finite(self):
        a, ea = C.build(fixture(), today="2026-12-11")
        b, eb = C.build(fixture(), today="2026-12-11")
        self.assertEqual((ea, eb), ([], []))
        self.assertEqual(C.dump(a), C.dump(b))
        for n in a["nodes"]:
            for k in ("x", "y", "z"):
                self.assertTrue(isinstance(n[k], float) and math.isfinite(n[k]), f"{n['id']}.{k}")
        self.assertEqual(len({n["id"] for n in a["nodes"]}), len(a["nodes"]))

    def test_input_order_does_not_move_nodes(self):
        base, _ = C.build(fixture(), today="2026-12-11")
        src = fixture()
        rnd = random.Random(3)
        for key in ("papers", "genomics", "basics"):
            rnd.shuffle(src[key])
        src["concepts"] = dict(reversed(list(src["concepts"].items())))
        other, errs = C.build(src, today="2026-12-11")
        self.assertEqual(errs, [])
        pos = lambda d: {n["id"]: (n["x"], n["y"], n["z"]) for n in d["nodes"]}   # noqa: E731
        self.assertEqual(pos(base), pos(other))
        self.assertEqual(base["edges"], other["edges"])

    def test_radius_follows_layer(self):
        data, _ = C.build(fixture(), today="2026-12-11")
        by = {n["id"]: n for n in data["nodes"]}
        r = lambda i: math.sqrt(by[i]["x"] ** 2 + by[i]["y"] ** 2 + by[i]["z"] ** 2)   # noqa: E731
        self.assertEqual([by[i]["layer"] for i in ("lens:topology", "cn.pharm.sodium-channel.qrs", "cn.cardio.reentry.circuit", "paper-2026-0001", "rs-2026-0001")],
                         [0, 1, 2, 3, 4])
        self.assertLess(r("lens:topology"), r("cn.pharm.sodium-channel.qrs"))
        self.assertLess(r("cn.pharm.sodium-channel.qrs"), r("paper-2026-0005"))
        self.assertLess(r("paper-2026-0005"), r("rs-2026-0001"))
        self.assertEqual(sorted(n["id"] for n in data["nodes"] if n["kind"] == "lens"), sorted("lens:" + k for k in C.LENS_KEYS))

    def test_bundle_shape(self):
        data, _ = C.build(fixture(), today="2026-12-11")
        text = C.dump(data)
        mark = "window.MEDKOS_CONSTELLATION = "
        back = json.loads(text[text.index(mark) + len(mark):].rstrip().rstrip(";"))
        self.assertEqual(sorted(back), ["clusters", "edges", "generated", "kinds", "layers", "lenses", "maps", "nodes", "stats"])
        self.assertEqual(set(back["nodes"][0]), {"id", "kind", "title", "topic", "sub", "year", "citations", "landmark", "tags", "x", "y", "z", "layer", "cluster", "url"})
        self.assertNotIn("abstract", text)
        self.assertEqual(back["stats"]["nodes"], len(back["nodes"]))
        self.assertEqual(back["stats"]["fact"] + back["stats"]["hypothesis"], len(back["edges"]))
        urls = {n["id"]: n["url"] for n in back["nodes"]}
        self.assertEqual(urls["paper-2026-0001"], "papers.html?id=paper-2026-0001")
        self.assertEqual(urls["cn.cardio.reentry.circuit"], "index.html?concept=cn.cardio.reentry.circuit")
        self.assertEqual(urls["genomics-p04"], "genomics.html#genomics-p04")


class FactVsHypothesis(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data, cls.errs = C.build(fixture(), today="2026-12-11")
        cls.edges = cls.data["edges"]

    def test_no_errors_and_only_two_kinds(self):
        self.assertEqual(self.errs, [])
        self.assertEqual({e["kind"] for e in self.edges}, {"fact", "hypothesis"})
        self.assertTrue(all(e.get("why") for e in self.edges), "모든 엣지에 근거 글이 있어야 한다")

    def test_fact_relations_come_from_the_repo(self):
        fact = {(e["rel"], e["a"], e["b"]) for e in self.edges if e["kind"] == "fact"}
        self.assertIn(("related", "cn.id.cre.carbapenemase", "paper-2026-0003"), fact)
        self.assertIn(("root", "cn.cardio.reentry.circuit", "cn.pharm.sodium-channel.qrs"), fact)
        self.assertIn(("chapter", "genomics-ch17", "genomics-p04"), fact)
        self.assertIn(("link", "ailab-basics-45", "genomics-p04"), fact)
        self.assertIn(("link", "paper-prep-04", "genomics-p04"), fact)
        self.assertIn(("lens", "ailab-basics-40", "lens:topology"), fact)
        self.assertIn(("lens", "genomics-p04", "lens:prob_info"), fact)
        self.assertEqual({e["rel"] for e in self.edges if e["kind"] == "fact"}, {"related", "root", "chapter", "link", "lens", "sim"})

    def test_everything_a_reasoning_card_claims_is_hypothesis(self):
        touching = [e for e in self.edges if "rs-2026-0001" in (e["a"], e["b"])]
        self.assertTrue(touching)
        self.assertEqual({e["kind"] for e in touching}, {"hypothesis"})
        hyp = {(e["rel"], e["a"], e["b"]) for e in self.edges if e["kind"] == "hypothesis"}
        self.assertIn(("seed", "rs-2026-0001", "paper-2026-0001"), hyp)
        self.assertIn(("lens", "rs-2026-0001", "lens:topology"), hyp)
        self.assertIn(("branch", "rs-2026-0001", "lens:dynamics"), hyp)
        self.assertIn(("lens-ref", "paper-2026-0001", "lens:topology"), hyp)
        self.assertIn(("lexicon", "paper-2026-0005", "lens:prob_info"), hyp, "제목의 렌즈 낱말(bayesian)은 글자 일치일 뿐 — 가설")
        self.assertFalse({(e["a"], e["b"]) for e in self.edges if e["kind"] == "fact"}
                         & {(e["a"], e["b"]) for e in self.edges if e["kind"] == "hypothesis" and e["rel"] != "lens"})

    def test_map_payload(self):
        m = self.data["maps"][0]
        self.assertEqual(m["lenses"], ["topology", "dynamics"])
        self.assertEqual([b["lens"] for b in m["branches"]], ["topology", "dynamics"])
        self.assertEqual(m["thread"][0]["who"], "claude")
        self.assertFalse(any(k.startswith("_") for k in m))

    def _errs(self, meta=None, body=None):
        src = fixture()
        src["reasoning"] = [{"meta": meta or rs_meta(), "body": RS_BODY if body is None else body, "name": "rs-2026-0001.md"}]
        return C.build(src, today="2026-12-11")[1]

    def test_contract_blocks_fabrication(self):
        self.assertTrue(any("저장소에 없는 id" in e for e in self._errs(meta=rs_meta(seed_ids=["paper-2026-9999"]))))
        self.assertTrue(any("저장소에 없는 id" in e for e in self._errs(body=RS_BODY.replace("`cn.pharm.sodium-channel.qrs`", "`paper-2099-0001`"))))
        self.assertTrue(any("PMID 49999999" in e for e in self._errs(body=RS_BODY.replace("PMID 40000001", "PMID 49999999"))))
        self.assertTrue(any("confidence: high" in e for e in self._errs(meta=rs_meta(confidence="high"))))
        self.assertTrue(any("reviewed" in e for e in self._errs(meta=rs_meta(review_status="reviewed"))))

    def test_contract_blocks_broken_structure(self):
        self.assertTrue(any("lenses 는 둘 이상" in e for e in self._errs(meta=rs_meta(lenses=["topology"]))))
        self.assertTrue(any("허용" in e for e in self._errs(meta=rs_meta(lenses=["topology", "chemistry"]))))
        self.assertTrue(any("본문 절 누락" in e for e in self._errs(body=RS_BODY.replace("## 검증 안 된 추측(가설 가지)", "## 추측"))))
        self.assertTrue(any("질문" in e for e in self._errs(body=RS_BODY.replace("싶은가요?", "싶다."))))
        self.assertTrue(any("가설 가지는" in e for e in self._errs(body=RS_BODY.replace("- **[위상수학]** 체표", "- 체표"))))
        self.assertTrue(any("다르다" in e for e in self._errs(meta=rs_meta(lenses=["topology", "dynamics", "graph"]))))
        self.assertTrue(any("status" in e for e in self._errs(meta=rs_meta(status="done"))))
        self.assertTrue(any("id 「" in e for e in self._errs(meta=rs_meta(id="reasoning-1"))))


class Wiring(unittest.TestCase):
    def test_reasoning_type_and_id_prefix(self):
        import frontmatter
        import state
        self.assertIn("reasoning", frontmatter.VALID_TYPES)
        self.assertEqual(state.ID_PREFIX.get("reasoning"), "rs")
        self.assertEqual(state.TYPE_DIR.get("reasoning"), "reasoning")
        schema = (ROOT / "schemas" / "frontmatter.md").read_text(encoding="utf-8")
        self.assertIn("## 추론 마인드맵 (reasoning)", schema)

    def test_page_loads_theme_before_style_and_versions_match(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        ver = re.search(r'const VERSION = "medkos-v(\d+)"', sw).group(1)
        html = (DOCS / "constellation.html").read_text(encoding="utf-8")
        t = re.search(r'<script src="theme\.js\?v=\d+"></script>', html)
        s = re.search(r'<link rel="stylesheet" href="style\.css', html)
        self.assertTrue(t and s and t.start() < s.start(), "theme.js 는 style.css 보다 먼저")
        self.assertEqual(set(re.findall(r"\?v=(\d+)", html)), {ver})
        order = [html.index(f'src="{name}') for name in ("constellation.js", "synckey.js", "tracks-sync.js", "constellation-3d.js", "constellation-app.js", "pwa.js")]
        self.assertEqual(order, sorted(order))
        self.assertNotRegex(html, r'(?:src|href)="/', "docs 는 상대경로만 쓴다")

    def test_service_worker_knows_the_page(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        for name in ("constellation.html", "constellation.css", "constellation-3d.js", "constellation-app.js"):
            self.assertIn(f'"./{name}"', sw)
        data_re = re.search(r"const DATA_RE = /(.+)/;", sw).group(1)
        self.assertIn(r"constellation\.js", data_re)
        self.assertNotIn('"./constellation.js"', sw, "자료 번들은 껍데기 목록이 아니라 DATA_RE(network-first)로")

    def test_tab_on_every_page_right_after_genomics(self):
        # 2026-12-11 구조화학 탭이 유전체학 바로 뒤에 들어왔다 — 유전체학 → 구조화학 → 성좌 사슬로 본다.
        for name in NAV_PAGES:
            html = (DOCS / name).read_text(encoding="utf-8")
            self.assertRegex(html, r'genomics\.html"[^\n]*\n\s*<a href="structbio\.html"[^>]*>[^\n]*\n\s*'
                                   r'<a href="constellation\.html"[^>]*>🌌 지식 성좌</a>', name)
        self.assertIn('<a href="constellation.html" class="active">', (DOCS / "constellation.html").read_text(encoding="utf-8"))

    def test_links_into_the_constellation(self):
        self.assertIn('constellation.html#node=', (DOCS / "papers-app.js").read_text(encoding="utf-8"))
        self.assertIn("🌌 성좌에서 보기", (DOCS / "papers-app.js").read_text(encoding="utf-8"))
        self.assertIn('"reasoning"', (DOCS / "search-app.js").read_text(encoding="utf-8"))
        app = (DOCS / "constellation-app.js").read_text(encoding="utf-8")
        self.assertIn("[MedKOS 추론 마인드맵 · ", app)
        self.assertIn('SYNC.touch("constellation"', app)

    def test_no_literal_colors(self):
        for name in UI_FILES:
            text = (DOCS / name).read_text(encoding="utf-8")
            self.assertEqual([m.group(0) for m in COLOR.finditer(text)], [], name)
        style = (DOCS / "style.css").read_text(encoding="utf-8")
        used = set()
        for name in UI_FILES:
            used |= set(re.findall(r"var\((--[a-z0-9-]+)", (DOCS / name).read_text(encoding="utf-8")))
        missing = sorted(v for v in used if not re.search(re.escape(v) + r"\s*:", style))
        self.assertEqual(missing, [], "style.css 에 없는 변수")

    def test_publish_and_workflows(self):
        pub = (HERE / "publish.py").read_text(encoding="utf-8")
        self.assertRegex(pub, r'"export_related_web\.py",\s*"export_constellation_web\.py"')
        wf = ROOT / ".github" / "workflows"
        for name in ("scrape-papers.yml", "landmark-papers.yml"):
            y = (wf / name).read_text(encoding="utf-8")
            i, j, k = (y.index("python pipelines/" + s) for s in ("export_papers_web.py", "export_related_web.py", "export_constellation_web.py"))
            self.assertTrue(i < j < k, name)
            self.assertIn("docs/related.js docs/constellation.js", y)
        self.assertIn('"Landmark papers (weekly)"', (wf / "pages.yml").read_text(encoding="utf-8"))
        self.assertIn("python pipelines/test_constellation.py", (wf / "tests.yml").read_text(encoding="utf-8"))
        self.assertTrue((ROOT / ".claude" / "skills" / "reasoning-map" / "SKILL.md").exists())


class JsCores(unittest.TestCase):
    def _node(self, script: str) -> dict:
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        return json.loads(r.stdout)

    def test_tracks_sync_constellation_domain(self):
        src = (DOCS / "tracks-sync.js").read_text(encoding="utf-8")
        self.assertIn('constellation: "medkos_constellation"', src)
        core = src[src.index("/* <tracks-sync-core>"):src.index("/* </tracks-sync-core> */")]
        out = self._node(
            "if (typeof globalThis.crypto === 'undefined') { globalThis.crypto = require('crypto').webcrypto; }\n" + core + r"""
(async () => {
  const A = { v: 1, u: "2026-12-11T03:00:00Z", ideas: { c1: "옛 메모" }, ideasT: { c1: "2026-12-10T00:00:00Z" },
    constellation: { br: {
      b1: { n: "paper-2026-0001", l: "topology", t: "처음 적은 가지", at: "2026-12-11T01:00:00Z" },
      b2: { n: "cn.cardio.reentry.circuit", l: "dynamics", t: "지워질 가지", at: "2026-12-11T02:00:00Z" },
      b4: { n: "", l: "graph", t: "노드 없는 가지", at: "2026-12-11T02:00:00Z" } }, brDel: {} } };
  const B = { v: 1, u: "2026-12-11T06:00:00Z",
    constellation: { br: {
      b1: { n: "paper-2026-0001", l: "topology", t: "고쳐 적은 가지", at: "2026-12-11T04:00:00Z" },
      b3: { n: "free:패혈증", l: "graph", t: "다른 기기의 가지", at: "2026-12-11T05:00:00Z" } },
      brDel: { b2: "2026-12-11T05:30:00Z" } } };
  const OLD = { v: 1, u: "2026-12-01T00:00:00Z", ideas: { c9: "성좌가 없던 때의 상태" }, ideasT: { c9: "2026-12-01T00:00:00Z" } };
  const ab = mergeTracks(A, B), ba = mergeTracks(B, A);
  const env = await seal(ab, "k"), back = await unseal(env, "k");
  console.log(JSON.stringify({
    commute: sameState(ab, ba), idempotent: sameState(mergeTracks(ab, ab), ab), absorb: sameState(mergeTracks(ab, A), ab),
    assoc: sameState(mergeTracks(mergeTracks(A, B), OLD), mergeTracks(A, mergeTracks(B, OLD))),
    ids: Object.keys(ab.constellation.br).sort(), b1: ab.constellation.br.b1.t, del: ab.constellation.brDel,
    oldOk: sameState(mergeTracks(OLD, {}), OLD), oldHasDomain: JSON.stringify(normState(OLD).constellation),
    keptIdeas: mergeTracks(OLD, A).ideas, count: countItems(ab) - countItems(Object.assign({}, ab, { constellation: undefined })),
    roundtrip: sameState(back, ab), leak: JSON.stringify(env).indexOf("고쳐 적은") >= 0
  }));
})();
""")
        self.assertTrue(out["commute"] and out["idempotent"] and out["absorb"] and out["assoc"])
        self.assertEqual(out["ids"], ["b1", "b3"], "지운 가지(b2) · 노드 없는 가지(b4)는 남지 않는다")
        self.assertEqual(out["b1"], "고쳐 적은 가지")
        self.assertEqual(out["del"], {"b2": "2026-12-11T05:30:00Z"})
        self.assertTrue(out["oldOk"], "성좌가 없던 옛 상태와 100 % 호환")
        self.assertEqual(json.loads(out["oldHasDomain"]), {"br": {}, "brDel": {}})
        self.assertEqual(out["keptIdeas"], {"c1": "옛 메모", "c9": "성좌가 없던 때의 상태"})
        self.assertEqual(out["count"], 2)
        self.assertTrue(out["roundtrip"])
        self.assertFalse(out["leak"])

    def test_engine_pure_math(self):
        src = (DOCS / "constellation-3d.js").read_text(encoding="utf-8")
        core = src[src.index("/* <cz3d-core>"):src.index("/* </cz3d-core> */")]
        out = self._node(core + r"""
const q = qNorm(qMul(qAxis([0, 1, 0], 0.7), qAxis([1, 0, 0], -0.4)));
const v = qRot(q, [3, -4, 12]);
const cam = { q: q, c: [0, 0, 0], dist: 560, f: 560, zoom: 1.5, pan: [10, -5] };
const p = project([20, 30, -40], cam, 800, 600);
const quarter = qRot(qAxis([0, 1, 0], Math.PI / 2), [0, 0, 1]);
console.log(JSON.stringify({
  len: Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]),
  finite: [p.x, p.y, p.s, p.d].every(Number.isFinite), center: project([0, 0, 0], cam, 800, 600),
  behind: project([0, 0, 10000], { q: [0, 0, 0, 1], c: [0, 0, 0], dist: 560, f: 560, zoom: 1, pan: [0, 0] }, 800, 600),
  quarter: quarter.map((x) => Math.round(x * 1e6) / 1e6),
  lerp: qLerp([0, 0, 0, 1], [0, 0, 0, -1], 0.5),
  ease: [ease(-1), ease(0.5), ease(2)], fog: [fog(0, 10, 20), fog(20, 10, 20)],
  hops: hops([[1], [0, 2], [1, 3], [2, 4], [3]], 0, 2),
  hit: hitTest([{ x: 10, y: 10, r: 4, d: 50, i: 0 }, null, { x: 12, y: 10, r: 4, d: 20, i: 2 }, { x: 300, y: 300, r: 4, d: 1, i: 3 }], 11, 10, 3),
  miss: hitTest([{ x: 10, y: 10, r: 4, d: 50, i: 0 }], 100, 100, 3)
}));
""")
        self.assertAlmostEqual(out["len"], 13.0, places=9)
        self.assertTrue(out["finite"])
        self.assertEqual((out["center"]["x"], out["center"]["y"]), (410, 295))
        self.assertIsNone(out["behind"])
        self.assertEqual(out["quarter"], [1, 0, 0], "y 축으로 +90° 돌리면 앞(+z)의 점이 오른쪽(+x)으로 간다")
        self.assertEqual([abs(x) for x in out["lerp"]], [0, 0, 0, 1])
        self.assertEqual(out["ease"], [0, 0.5, 1])
        self.assertEqual(out["fog"], [1, 0.28])
        self.assertEqual(out["hops"], {"0": 0, "1": 1, "2": 2})
        self.assertEqual(out["hit"], 2, "겹치면 앞의 것")
        self.assertEqual(out["miss"], -1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
