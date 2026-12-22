#!/usr/bin/env python3
"""test_constellation.py — 「🌌 지식 성좌 · 추론 마인드맵」(export_constellation_web.py → docs/constellation.html) 회귀 시험.

보는 것(고정 픽스처 — 실제 content/ 를 훑지 않는다):
  1. 논문 ↔ 논문 TF-IDF 유사도가 결정론인가, 근거 문자열(why)이 공유 핵심어 + 점수로 나오는가.
  2. 좌표가 같은 입력 · 뒤섞은 입력에서 같고 NaN · Inf 가 없는가.
  3. 사실 엣지와 가설 엣지가 섞이지 않는가 · 추론 마인드맵 계약 위반(없는 id · 저장소에 없는 PMID · 빠진 절 · confidence high)을 막는가.
  4. 화면 배선: theme.js → style.css 순서 · sw.js VERSION/SHELL/DATA_RE · 모든 화면의 탭 · 색 값 금지 · publish/워크플로 연결.
  5. tracks-sync.js 의 constellation 영역 병합(교환 · 멱등 · 묘비 · 옛 상태 호환)과 3D 엔진의 순수 계산(node).
  6. (2026-12-12) 주제 이름 통일(canon_topic — 앱 SUBJ_ALIAS 와 같은 곳으로) · 구조화학 ↔ 렌즈/문서/논문 사실 엣지.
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
UI_FILES = ("constellation.css", "constellation-3d.js", "constellation-layout.js", "constellation-research.js", "research-basket.js",
            "constellation-bayes.js", "constellation-app.js")
NAV_PAGES = ("index.html", "papers.html", "search.html", "whatsnew.html", "ailab.html", "research.html",
             "ailab-basics.html", "atlas3d.html", "genomics.html", "constellation.html", "structbio.html", "evidence.html")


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

    def test_overlapping_bigram_chain_counts_as_one_term(self):
        # 긴 용어 1개가 연쇄 바이그램 3개로 쪼개져도 공유 핵심어 1개로만 세어 sim 엣지를 만들지 않는다.
        vec_a = {
            "n-terminal pro-b-type": 0.5,
            "pro-b-type natriuretic": 0.6,
            "natriuretic peptide": 0.5,
            "alpha": 0.3,
        }
        vec_b = {
            "n-terminal pro-b-type": 0.5,
            "pro-b-type natriuretic": 0.6,
            "natriuretic peptide": 0.5,
            "beta": 0.3,
        }
        self.assertEqual(C.shared_terms(vec_a, vec_b), ["pro-b-type natriuretic"])
        papers = [
            paper("paper-2026-0101", "Cardiology", "N-terminal pro-B-type natriuretic peptide assay", "Alpha unique biomarker protocol.", "40000101"),
            paper("paper-2026-0102", "Cardiology", "N-terminal pro-B-type natriuretic peptide trends", "Beta unrelated oncology framing.", "40000102"),
        ]
        self.assertEqual(C.similar_papers(papers), [])

    def test_similar_papers_skips_notices_and_placeholders(self):
        base = paper(
            "paper-2026-0200",
            "Cardiology",
            "Atrial tachycardia recurrence after pulsed field ablation",
            "Pulmonary vein isolation using pulsed field ablation for atrial fibrillation. Macro-reentrant atrial tachycardia circuits.",
            "40000200",
        )
        valid_match = paper(
            "paper-2026-0201",
            "Cardiology",
            "Pulsed field ablation versus cryoballoon for atrial fibrillation",
            "Pulsed field ablation and cryoballoon pulmonary vein isolation were compared for atrial fibrillation recurrence.",
            "40000201",
        )
        notice_titles = [
            "Correction: Pulsed field ablation for atrial fibrillation",
            "Statement of Retraction: Pulsed field ablation for atrial fibrillation",
            "Reply to: Pulsed field ablation for atrial fibrillation",
            "Response by Smith to: Pulsed field ablation for atrial fibrillation",
            "Letter to the editor: Pulsed field ablation for atrial fibrillation",
            "Comment on: Pulsed field ablation for atrial fibrillation",
        ]
        papers = [base, valid_match]
        for idx, title in enumerate(notice_titles, start=202):
            papers.append(paper(f"paper-2026-0{idx}", "Cardiology", title, valid_match["abstract"], f"40000{idx}"))
        papers.append(paper("paper-2026-0210", "Cardiology", "Pulsed field ablation atrial fibrillation circuits", "(초록 없음)", "40000210"))
        papers.append(paper("paper-2026-0211", "Cardiology", "Pulsed field ablation atrial fibrillation circuits", "(no abstract available)", "40000211"))
        # 수집기가 실제로 쓰는 표기(content/papers) — 위의 두 표기만 시험하면 진짜 자리표를 놓친다.
        for idx, text in enumerate(("(PubMed에 초록 없음)", "[This corrects the article DOI: 10.1000/example.]"), start=212):
            papers.append(paper(f"paper-2026-0{idx}", "Cardiology", "Pulsed field ablation atrial fibrillation circuits", text, f"40000{idx}"))
        # df_max(전체의 12%)가 현실적인 코퍼스처럼 작동하도록 무관한 배경 논문을 함께 둔다.
        for idx in range(70):
            papers.append(paper(f"paper-2026-03{idx:02d}", "Pediatrics", f"Topic alpha{idx} beta{idx}", f"Background gamma{idx} delta{idx}.", f"400003{idx:02d}"))
        edges = C.similar_papers(papers)
        pairs = {(e["a"], e["b"]) for e in edges}
        self.assertEqual(pairs, {("paper-2026-0200", "paper-2026-0201")})

    def test_notice_title_keeps_research_titles(self):
        import export_related_web as RW
        for mod in (C, RW):
            for title in ("Correction of hyponatremia and osmotic demyelination", "Response to Cardiac Resynchronization Therapy in LBBB"):
                self.assertIsNone(mod.NOTICE_TITLE.search(title), title)
            for title in ("Correction: trial X", "Correction to: trial X", "Response by Smith to: trial X", "Response to Letter regarding trial X"):
                self.assertIsNotNone(mod.NOTICE_TITLE.search(title), title)

    def test_new_boilerplate_stopwords(self):
        counts = C.term_counts(
            "Tertiary prevalence meta-analysis with PROSPERO economic validation",
            "United States center cohort",
        )
        for word in ("tertiary", "prevalence", "meta-analysis", "prospero", "economic", "validation", "united", "states", "center"):
            self.assertNotIn(word, counts)

    def test_weighted_layout_disc_pulls_higher_sim_closer(self):
        ids = ["n1", "n2", "n3", "n4"]
        layer_of = {i: 3 for i in ids}
        def dist(pos, a, b):
            return math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1])
        weak = C.layout_disc(ids, layer_of, [("n1", "n2", 0.35), ("n3", "n4", 1.8)])
        again = C.layout_disc(ids, layer_of, [("n3", "n4", 1.8), ("n1", "n2", 0.35)])
        self.assertEqual(weak, again)
        self.assertLess(dist(weak, "n3", "n4"), dist(weak, "n1", "n2"))
        nodes = [
            {"id": "p1", "cluster": "t:Cardiology", "layer": 3, "_clabel": "Cardiology"},
            {"id": "p2", "cluster": "t:Cardiology", "layer": 3, "_clabel": "Cardiology"},
            {"id": "p3", "cluster": "t:Cardiology", "layer": 3, "_clabel": "Cardiology"},
        ]
        edges = [
            {"a": "p1", "b": "p2", "kind": "fact", "rel": "sim", "score": 0.65},
            {"a": "p2", "b": "p3", "kind": "fact", "rel": "sim", "score": 0.18},
        ]
        C.place(nodes, edges)
        for nd in nodes:
            self.assertTrue(all(math.isfinite(nd[k]) for k in ("x", "y", "z")))


class MathBridges(unittest.TestCase):
    def test_explicit_method_and_lens_tags(self):
        tags = ["PPV", "gradient-descent", "bootstrap", "confounding", "embedding", "selective-prediction"]
        basics = [dict(id=f"b{i}", stage=i, tags=[t, "unrelated"]) for i, t in enumerate(tags, 1)]
        basics.extend([dict(id="b7", stage=7, group="가지 만들기", tags=["sir-model", "radon-transform"]),
                       dict(id="empty", stage=4), dict(id="vague", stage=2, tags=["ecg", "model"])])
        source = dict(basics=basics, prep=[dict(id="t", tags=["ecg", "selective-prediction"])])
        data, errors = C.build(source, today="2026-12-12")
        self.assertFalse(errors)
        edges = data["edges"]
        self.assertTrue(all(e["kind"] == "fact" for e in edges))
        for i, key in enumerate(("prob_info", "algebra", "prob_info", "graph", "geometry", "prob_info", "dynamics"), 1):
            lenses = {e["b"]: e["why"] for e in edges if e["a"] == f"b{i}" and e["rel"] == "lens"}
            self.assertLessEqual(len(lenses), 2)
            self.assertIn(basics[i-1]["tags"][0], lenses["lens:" + key])
        self.assertEqual({n["id"] for n in data["nodes"] if n["kind"] == "math" and not n["deg"]}, {"empty", "vague"})
        links = [e for e in edges if e["rel"] == "link"]
        self.assertEqual([(e["a"], e["b"]) for e in links], [("b6", "t")])
        self.assertIn("selective-prediction", links[0]["why"])
        basics.reverse()
        for b in basics:
            b.get("tags", []).reverse()
        again, _ = C.build(source)
        self.assertEqual(again["edges"], edges)
        self.assertEqual([(n["x"], n["y"], n["z"]) for n in data["nodes"]],
                         [(n["x"], n["y"], n["z"]) for n in again["nodes"]])

    def test_concept_lenses_are_optional_and_validated(self):
        import concepts
        self.assertEqual(tuple(C.LENS_KEYS), concepts.MATH_LENSES)
        for invalid in ("graph", ["bad"], None, [1], [["graph"]]):
            meta = {"math_lenses": invalid}
            self.assertTrue(any("math_lenses" in s and not s.startswith("[WARN]") for s in concepts.validate_concept(meta)))
            self.assertTrue(C.build({"concepts": {"a": meta}})[1])
        self.assertFalse(concepts.math_lens_errors({}))
        cards = {"a": dict(title="Wall stress", math_lenses=["geometry", "geometry"]),
                 "b": dict(layer="basic", tags=["pharmacokinetics"], math_lenses=["dynamics"])}
        data, errors = C.build({"concepts": cards})
        self.assertFalse(errors)
        self.assertEqual([(e["a"], e["b"], e["rel"], e["kind"]) for e in data["edges"]],
                         [("a", "lens:geometry", "lens", "fact"), ("b", "lens:dynamics", "lens", "fact")])

    def test_principle_uses_full_phrases_and_never_implies_causation(self):
        cards = {"a": dict(title="Wall stress"), "b": dict(layer="basic", summary=["탈분극이 시작된다"]),
                 "c": dict(tags=["protein-protein-interaction"]), "d": dict(condition="reentrant circuit"),
                 "empty": dict(tags=["wall", "stress"], summary=["blood pressure", "heart rate"])}
        papers = [dict(id="p", title="Pharmacokinetics", abstract=""),
                  dict(id="q", title="Mendelian randomization"),
                  dict(id="r", title="Clinical model", abstract="Blood pressure and heart rate, wall stress"),
                  dict(id="s", title="Results", abstract="Wall stress and WALL-STRESS"),
                  dict(id="t", title="Bayesian diagnostic accuracy"),
                  dict(id="u", title="Nonpharmacokinetics and flow", abstract="Wall stress with morphometry")]
        data, errors = C.build(dict(papers=papers, concepts=cards))
        self.assertFalse(errors)
        principles = [e for e in data["edges"] if e["rel"] == "principle"]
        self.assertTrue(all(e["kind"] == "hypothesis" and "모델링 관점, 인과 아님" in e["why"] for e in principles))
        self.assertEqual({(e["a"], e["b"]) for e in principles}, {
            ("a","lens:geometry"), ("b","lens:dynamics"), ("c","lens:graph"), ("d","lens:topology"),
            ("d","lens:dynamics"), ("p","lens:dynamics"), ("q","lens:prob_info"), ("s","lens:geometry")})
        self.assertEqual([e["rel"] for e in data["edges"] if e["a"] == "t" and e["b"] == "lens:prob_info"], ["lexicon"])
        self.assertFalse(C.principle_hits("model rate analysis network score risk pressure flow level change"))

    def test_principle_ranking_and_cap(self):
        papers = [dict(id=f"p{i:02}", title="Wall stress", pubdate="2023", citations=1) for i in range(44)]
        papers.extend([dict(id="a", title="", abstract="Wall stress; wall stress", landmark=True, citations=999),
                       dict(id="landmark", title="Wall stress", landmark=True),
                       dict(id="cited", title="Wall stress", citations=101),
                       dict(id="new", title="Wall stress", pubdate="2025", citations=1)])
        blocked = [dict(a="lens:geometry", b="p00", kind="fact", rel="lens")]
        edges = C.principle_edges(papers, {}, blocked)
        self.assertEqual(edges, C.principle_edges(papers[::-1], {}, blocked))
        self.assertEqual(len(edges), 40)
        self.assertEqual([e["a"] for e in edges[:4]], ["landmark", "cited", "new", "p01"])
        self.assertEqual(edges[-1]["a"], "p37")


class PaperBridges(unittest.TestCase):
    def test_new_resolution_alerts_are_not_facts(self):
        gap = dict(gapId="gap-ac", a="a", c="c", conceptsA=["left"], conceptsC=["right"])
        by_id = {"a": {"x": 1.}, "c": {"y": 1.}, "b": {"x": .6, "y": .8}, "one": {"x": 1.}}
        papers = [dict(id=k) for k in by_id]
        findings = C.detect_gap_resolutions([gap], papers + [dict(id="both", cites=["a", "c"]),
            dict(id="notes", concepts=["left", "right"]), dict(id="one-note", concepts=["left"])], by_id)
        self.assertEqual({x["paperId"] for x in findings}, {"b", "both", "notes"})
        self.assertTrue(all(x["needsVerification"] and x["kind"] == "bridged_by_new_paper" for x in findings))
        prev = dict(nodes=[dict(id=k, kind="paper") for k in "ac"], discoveries={"researchGaps": [gap]})
        edges = [dict(a="a", b="b", kind="hypothesis")]
        args = (papers, list(by_id.values()), [], edges)
        first = C.resolution_alerts(prev, *args)
        self.assertEqual(len(first), 1)
        prev["nodes"].append(dict(id="b", kind="paper"))
        self.assertEqual(C.resolution_alerts(prev, *args), [])
        prev["discoveries"] = {"gapResolutions": first, "researchGaps": []}
        self.assertEqual(C.resolution_alerts(prev, *args), first)
        self.assertEqual(edges, [dict(a="a", b="b", kind="hypothesis")])


    def test_three_tiers_and_distances_only_follow_facts(self):
        papers = [dict(id=x, kind="paper", topic=x) for x in "abcdef"]
        nodes = papers + [dict(id="hub", kind="basic"), dict(id="maybe", kind="lens")]
        edges = [dict(a=x, b="hub", kind="fact", rel="related") for x in "ab"]
        edges += [dict(a=x, b="maybe", kind="hypothesis", rel="principle") for x in "cd"]
        edges += [dict(a=x, b="maybe", kind="candidate", rel="lens") for x in "ef"]
        vecs = [{"ab":.5}]*2 + [{"cd":.7}]*2 + [{"ef":.4}]*2
        original = copy.deepcopy((nodes, edges))
        out = C.paper_bridge_analysis(nodes, edges, papers, vecs)
        self.assertEqual(out, C.paper_bridge_analysis(nodes[::-1], edges[::-1], papers[::-1], vecs[::-1]))
        self.assertEqual(original, (nodes, edges))
        hub, = out["bridgeHubs"]
        self.assertEqual((hub["id"], hub["pairCount"], hub["topics"], hub["centrality"]), ("hub", 1, ["a","b"], 1))
        self.assertEqual(hub["pairs"][0]["graphHops"], 2)
        hyp, = out["hypothesisBridges"]
        self.assertEqual(hyp["via"], ["maybe"])
        self.assertIsNone(hyp["graphHops"])
        gap, = out["researchGaps"]
        self.assertEqual((gap["a"],gap["c"],gap["sim"],gap["graphHops"]), ("e","f",.16,None))
        self.assertTrue(0 < gap["score"] <= 100)
        self.assertIn("ef", gap["pubmedQuery"])
        self.assertFalse(any(e["a"] == "e" and e["kind"] == "fact" for e in edges))
        more = C.paper_bridge_analysis(nodes, [], papers[-2:], [{"first":.4, "second":.2}]*2)
        self.assertEqual(more["hypothesisBridges"][0]["sharedTerms"], ["first","second"])

    def test_hop_limit_and_gap_cap(self):
        papers = [dict(id=str(i), kind="paper", topic="same") for i in range(15)]
        edges = [dict(a=str(i), b=str(i+1), kind="fact", rel="sim") for i in range(5)]
        out = C.paper_bridge_analysis(papers, edges, papers, [{"term":.6}]*len(papers))
        self.assertEqual(len(out["researchGaps"]), 60)
        pair = C.paper_bridge_analysis(papers, edges, papers[:6], [{"term":.6}]*6)
        lookup = {(r["a"],r["c"]): r for r in pair["researchGaps"]}
        self.assertEqual(lookup["0","4"]["graphHops"], 4)
        self.assertIsNone(lookup["0","5"]["graphHops"])
        self.assertGreater(lookup["0","5"]["score"], lookup["0","4"]["score"])


class ConceptTransfer(unittest.TestCase):
    def setUp(self):
        self.cards = {cid: dict(id=cid, title=cid, topic=topic, errors=[], sections=[], hash=cid)
                      for cid, topic in (("a","X"),("b","Y"),("c","Z"),("d","X"),("e","Z"),("f","Y"),("h","Y"),
                                         ("rare","M"),("common","M"),("new","M"))}
        for key in ("rare", "common", "new"):
            self.cards[key]["layer"] = "basic"
        self.cards["a"].update(roots=["common","rare"], see_also=["e","e","Cardiology"], math_lenses=["graph"])
        self.cards["e"].update(see_also=["a"], math_lenses=["graph"])
        self.cards["h"].update(math_lenses=["graph"])
        self.cards["b"]["roots"] = ["rare"]
        self.cards["c"]["roots"] = ["common"]
        self.cards["d"]["roots"] = ["common"]
        self.related = {"concepts": {cid: [{"id":"p"}] for cid in ("a","e","f")}}

    def test_missing_and_self_links_are_blocking(self):
        import concepts as notes
        import export_concepts_web as web
        self.assertFalse(notes.see_also_link_errors(self.cards))
        self.cards["a"]["see_also"] = ["a", "cn.any.unwritten.goal", "Emergency Medicine"]
        errors = notes.see_also_link_errors(self.cards)["a"]
        self.assertEqual(len(web.blocking(errors)), 2)
        self.assertTrue(any("자기" in e for e in errors))
        self.assertTrue(any("cn.any.unwritten.goal" in e for e in errors))
        self.assertIn("bad", notes.see_also_link_errors({"bad":{"see_also":"cn.x.y.z"}}))
        from concept_links import see_also_pairs
        malformed = {"a": {"see_also": "b"}, "b": {"see_also": 3}}
        self.assertEqual(see_also_pairs(malformed), [])
        self.assertIn("오류 2건", notes.audit_report(malformed))

    def test_see_also_pairs_are_unique_facts(self):
        data, errors = C.build(dict(concepts=self.cards))
        self.assertFalse(errors)
        links = [e for e in data["edges"] if e["why"] == "정리본의 관련 단원(see_also)"]
        self.assertEqual(links, [dict(a="a",b="e",rel="link",kind="fact",why="정리본의 관련 단원(see_also)")])
        original, _ = C.build(dict(concepts={cid: dict(c, see_also=[]) for cid, c in self.cards.items()}))
        def sky(bundle):
            return {n["id"]: (n["x"], n["y"], n["z"]) for n in bundle["nodes"]}
        self.assertEqual(sky(data), sky(original))

    def test_transfer_cap_reverse_links_and_ties(self):
        from concept_links import ConceptLinks
        cards = {"start": dict(topic="X")}
        for i in range(12):
            cards[f"c{i:02}"] = dict(topic="Y", see_also=["start"])
        expected = [f"c{i:02}" for i in range(10)]
        for items in (cards, dict(reversed(list(cards.items())))):
            paths = ConceptLinks(items, {}).fields("start")["crossTransfer"]
            self.assertEqual([row["id"] for row in paths], expected)
            self.assertTrue(all(row["hops"] == 1 and row["seeAlso"] for row in paths))

    def test_cross_transfer_fields_in_lazy_web_bundle(self):
        from unittest.mock import patch
        import export_concepts_web as web
        import web_chunks
        with patch.object(web,"load_concepts",return_value=(self.cards, [])), \
             patch.object(web,"load_questions",return_value={}), patch.object(web.ol,"load",return_value=({}, [])), \
             patch.object(web,"read_related",return_value=self.related):
            built, errors = web.build()
        self.assertFalse(errors)
        rows = built["a"]["crossTransfer"]
        self.assertEqual([r["id"] for r in rows], ["e", "b", "f", "c"])
        self.assertEqual(rows[0]["score"], 2.75)
        self.assertTrue(rows[0]["seeAlso"])
        self.assertEqual(rows[0]["hops"], 1)
        self.assertEqual(rows[0]["sharedLenses"], ["graph"])
        self.assertEqual(built["e"]["crossTransfer"][0]["id"], "a")
        self.assertGreater(rows[1]["score"], rows[-1]["score"])
        self.assertEqual(rows[1]["viaRoots"][0]["id"], "rare")
        self.assertEqual(rows[2]["sharedPapers"], 1)
        self.assertEqual(built["h"]["crossTransfer"], [])
        self.assertEqual([(g["topic"], len(g["items"])) for g in built["common"]["supportsByTopic"]], [("X",2),("Z",1)])
        head, body = web_chunks.split_concept(built["a"])
        self.assertNotIn("crossTransfer",head)
        self.assertEqual(body["crossTransfer"],rows)

    def test_audit_and_suggest_commands_use_only_fixed_inputs(self):
        import concepts as notes
        from unittest.mock import patch
        from contextlib import redirect_stdout
        from io import StringIO
        def run(args):
            stream = StringIO()
            with patch.object(notes, "load_concepts", return_value=(self.cards, [])), \
                 patch.object(notes, "read_related", return_value=self.related), redirect_stdout(stream):
                status = notes.main(args)
            return status, stream.getvalue()
        sentence = "중복을 검사하기에 충분히 길게 쓴 가상의 문장입니다."
        self.cards["a"].update(title="sharedmarker", _body="## 판단\n"+sentence+" [[?abc]] †",
                               summary=[sentence], errors=["[WARN] warning","broken"],
                               review_status="needs_revision", checks=[{}],
                               sources=[dict(id="harrison-22",verified="text"),dict(id="abc",verified="citation")])
        status, report = run(["--audit","a"])
        self.assertEqual(status,1)
        for phrase in ("ERROR broken","WARN warning","[[?…]] 1건","† 1건","verified != text 출처 1개",
                       "해리슨 본문 대조 1/1","needs_revision","중복 1건","variants 보유 0개","checks 보유 1개",
                       "roots","see_also","math_lenses"):
            self.assertIn(phrase,report)
        self.cards["a"]["errors"] = []
        self.cards["new"]["tags"] = ["sharedmarker"]
        self.cards["f"]["condition"] = "sharedmarker"
        args = ["--suggest-links","a","--top","1"]
        status, first = run(args)
        self.assertEqual(status,0)
        self.assertIn("자동 후보일 뿐 확정 근거가 아님 — 원문·교과서 대조 후 의학적으로 타당한 것만 채택",first)
        self.assertIn("[candidate] new ",first)
        self.assertIn("[candidate] f ",first)
        self.assertIn("공유 논문 p",first)
        self.assertEqual(first.count("[candidate]"),2)
        self.cards = dict(reversed(list(self.cards.items())))
        self.assertEqual(run(args)[1],first)
        self.assertIn("정리본 감사",run(["--audit"])[1])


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
        src = fixture()
        src["qidObjectives"] = {"q":"cn.cardio.reentry.circuit", "empty":""}
        data, _ = C.build(src, today="2026-12-11")
        text = C.dump(data)
        mark = "window.MEDKOS_CONSTELLATION = "
        back = json.loads(text[text.index(mark) + len(mark):].rstrip().rstrip(";"))
        self.assertEqual(sorted(back), ["clusters", "discoveries", "edges", "generated", "kinds", "layers", "lenses", "maps", "nodes", "qidObjectives", "stats"])
        self.assertEqual(back["qidObjectives"], {"q":"cn.cardio.reentry.circuit"})
        self.assertEqual(set(back["nodes"][0]), {"id", "kind", "title", "topic", "sub", "year", "citations", "landmark", "tags", "x", "y", "z", "layer", "cluster", "url", "deg", "tier"})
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


class TopicCanon(unittest.TestCase):
    """같은 과가 이름만 달라 성좌의 방향이 갈리던 것(2026-12-12 실측) — 한 이름으로 모은다."""

    def test_split_names_meet(self):
        self.assertEqual(C.canon_topic("Obstetrics and Gynecology"), C.canon_topic("Obstetrics & Gynecology"))
        self.assertEqual(C.canon_topic("General Surgery"), C.canon_topic("Surgery"))
        self.assertEqual({C.canon_topic(t) for t in ("Hematology", "Hematology-Oncology", "Oncology")}, {"Hematology"})
        self.assertEqual(C.canon_topic("  Infectious   Disease "), "Infectious Disease")
        self.assertEqual(C.canon_topic("Laboratory Medicine"), "Laboratory Medicine", "표에 없는 이름은 그대로 둔다")
        self.assertEqual((C.canon_topic(""), C.canon_topic(None)), ("기타", "기타"))

    def test_follows_the_app_alias_table(self):
        app = (DOCS / "app.js").read_text(encoding="utf-8")
        block = app[app.index("const SUBJ_ALIAS = {"):]
        pairs = re.findall(r'"([^"]+)":\s*"([^"]+)"', block[:block.index("};")])
        self.assertGreater(len(pairs), 25)
        for k, v in pairs:
            self.assertEqual(C.canon_topic(k), v, f"SUBJ_ALIAS 의 「{k}」 가 성좌에서는 다른 곳으로 간다")
        for v in {v for _, v in pairs}:
            self.assertEqual(C.canon_topic(v), v, f"통일된 이름 「{v}」 이 다시 바뀐다")

    def test_weight_table_names_are_fixed_points(self):
        import yaml
        topics = yaml.safe_load((HERE / "weak_weights.yaml").read_text(encoding="utf-8"))["topics"]
        self.assertGreater(len(topics), 15)
        for t in topics:
            self.assertEqual(C.canon_topic(t), t, t)

    def test_papers_and_concepts_share_one_cluster(self):
        src = fixture()
        src["papers"] += [
            paper("paper-2026-0011", "Hematology-Oncology", "Imatinib in chronic myeloid leukemia", "Chronic myeloid leukemia.", "40000011"),
            paper("paper-2026-0012", "Oncology", "Lung cancer staging", "Lung cancer staging.", "40000012"),
            paper("paper-2026-0013", "Surgery", "Appendectomy timing", "Appendectomy.", "40000013"),
        ]
        src["concepts"].update({
            "cn.heme.cml.tki": {"id": "cn.heme.cml.tki", "type": "concept", "topic": "Hematology", "title": "CML", "date": "2026-11-09"},
            "cn.gs.appendicitis.timing": {"id": "cn.gs.appendicitis.timing", "type": "concept", "topic": "General Surgery", "title": "충수염", "date": "2026-11-09"},
            "cn.obgyn.a.b": {"id": "cn.obgyn.a.b", "type": "concept", "topic": "Obstetrics and Gynecology", "title": "가", "date": "2026-11-09"},
            "cn.obgyn.c.d": {"id": "cn.obgyn.c.d", "type": "concept", "topic": "Obstetrics & Gynecology", "title": "나", "date": "2026-11-09"},
        })
        data, errs = C.build(src, today="2026-12-12")
        self.assertEqual(errs, [])
        by = {n["id"]: n for n in data["nodes"]}
        self.assertEqual({by[i]["cluster"] for i in ("paper-2026-0011", "paper-2026-0012", "cn.heme.cml.tki")}, {"t:Hematology"})
        self.assertEqual({by[i]["cluster"] for i in ("paper-2026-0013", "cn.gs.appendicitis.timing")}, {"t:General Surgery"})
        self.assertEqual({by[i]["cluster"] for i in ("cn.obgyn.a.b", "cn.obgyn.c.d")}, {"t:Obstetrics & Gynecology"})
        self.assertEqual(by["paper-2026-0012"]["topic"], "Hematology")
        ids = {c["id"] for c in data["clusters"]}
        self.assertFalse(ids & {"t:Oncology", "t:Hematology-Oncology", "t:Surgery", "t:Obstetrics and Gynecology"}, ids)
        self.assertEqual({c["id"]: c["label"] for c in data["clusters"]}["t:Hematology"], "Hematology")


def sb_fixture() -> dict:
    src = fixture()
    src["papers"] += [
        paper("paper-2026-0101", "Hematology-Oncology", "Ponatinib after imatinib failure in chronic myeloid leukemia", "Third-generation inhibitor.", "40000101"),
        paper("paper-2026-0102", "Hematology-Oncology", "Kinase domain mutations in chronic myeloid leukemia",
              "Imatinib resistance was common. Patients on imatinib relapsed. After imatinib, a switch was made.", "40000102"),
        paper("paper-2026-0103", "Oncology", "ABL1 signalling in fibroblasts", "No drug is named in this abstract.", "40000103"),
        paper("paper-2026-0104", "Oncology", "BCR-ABL1 T315I and outcomes of salvage therapy", "All patients had received imatinib before.", "40000104", pubdate="2026-11-01"),
        paper("paper-2026-0105", "Oncology", "Tyrosine kinase inhibitors in daily practice", "Imatinib was used first. Imatinib was stopped.", "40000105"),
        paper("paper-2026-0106", "Oncology", "KRAS G12C in lung adenocarcinoma", "KRAS G12C is frequent.", "40000106"),
    ]
    src["structbio"] = [
        {"id": "sb-mod-03", "type": "structbio", "kind": "module", "subtopic": "대칭과 등변성", "math_lenses": ["algebra", "geometry", "chemistry"],
         "_body": "여기서는 아무 문서도 가리키지 않는다."},
        {"id": "sb-case-01", "type": "structbio", "kind": "case", "subtopic": "ABL1 T315I", "gene": "ABL1", "target_key": "abl1", "pdb_ids": ["2HYY", "3IK3"],
         "mutations": ["T315I"], "drugs": ["imatinib(이매티닙)", "ponatinib(포나티닙)"], "concepts": ["cn.id.cre.carbapenemase", "cn.none.not.here"],
         "_body": "모듈 `sb-mod-03` 에서 본 것. 근거 `paper-2026-0101`. 없는 문서 `sb-mod-09`, 자기 자신 `sb-case-01`, 내 실행 `sb-run-2026-0001`."},
        {"id": "sb-case-02", "type": "structbio", "kind": "case", "subtopic": "KRAS G12C", "gene": "KRAS", "target_key": "kras", "pdb_ids": ["6OIM"],
         "mutations": ["G12C"], "drugs": [], "_body": ""},
        {"id": "sb-run-2026-0001", "type": "structbio", "kind": "run", "subtopic": "내 실행", "target_key": "abl1", "_body": "`sb-case-01` 의 서열을 다시 돌렸다."},
    ]
    return src


class Discoveries(unittest.TestCase):
    def test_tiers_and_cross_cluster_ranking(self):
        nodes = [{"id": i, "cluster": group, "kind": kind, "topic": group, "landmark": i == "star"}
                 for i, group, kind in [("p", "X", "paper"), ("lone", "X", "paper"), ("one", "Y", "paper"),
                                        ("star", "Y", "paper"), ("map", "Z", "reasoning"), ("note", "Y", "concept")]]
        edges = [{"a": "p", "b": "map", "kind": "hypothesis"}, {"a": "p", "b": "note", "kind": "fact"},
                 {"a": "p", "b": "one", "kind": "fact"}]
        d = C.discoveries(nodes, edges)
        self.assertEqual([(n["deg"], n["tier"]) for n in nodes],
                         [(3, "core"), (0, "ambient"), (1, "ambient"), (0, "core"), (1, "core"), (1, "core")])
        self.assertEqual(d["isolatedStats"], dict(total=6, connected=4, isolated=2, core=4))
        self.assertEqual(d["bridges"], [{"id": "p", "cross": 3}])
        self.assertEqual(d["holes"], [dict(topic="Y", papers=2, links=0, uncovered=2),
                                      dict(topic="X", papers=2, links=2, uncovered=1)])
        self.assertEqual(d, C.discoveries(nodes[::-1], edges[::-1]))
        C.discoveries(nodes, edges[:2])
        self.assertEqual((nodes[0]["deg"], nodes[0]["tier"]), (2, "core"))

    def test_clinical_reasons(self):
        root = "cn.physio.ventricular-activation.bundle-branch-block"
        concepts = {root: {"layer": "basic"},
                    "cn.cardio.complete-rbbb.ecg-recognition": {"roots": [root]},
                    "cn.cardio.qrs-axis.limb-lead-polarity": {"roots": [root]},
                    "cn.cardio.heart-failure.hfref-gdmt-selection": {},
                    "cn.cardio.heart-failure.natriuretic-peptide-echo-diagnosis": {}}
        graph, errs = C.build({"concepts": concepts})
        self.assertEqual(errs, [])
        reasons = {e["rel"]: e["why"] for e in graph["edges"] if e["kind"] == "fact"}
        self.assertEqual(reasons["same-disease"], "같은 질환 단원 「heart-failure」")
        self.assertEqual(reasons["shared-root"], f"공통 기초 뿌리 「{root}」")

    def test_explicit_links_only_and_acronyms(self):
        src = sb_fixture()
        src["structbio"][0].update(genomics_links=["genomics-ch17", "genomics-ch99"], _body="genomics-ch17 · genomics-p04")
        graph, errs = C.build(src)
        self.assertEqual(errs, [])
        links = [e for e in graph["edges"] if e["a"] == "sb-mod-03" and e["b"].startswith("genomics-")]
        self.assertEqual([e["b"] for e in links], ["genomics-ch17", "genomics-p04"])
        self.assertTrue(all(e["kind"] == "fact" and e["rel"] == "link" and e["why"] for e in links))
        terms = C.term_counts("ABL1 KRAS SGLT2 ER", "STUDY CASE")
        self.assertTrue({"abl1", "kras", "sglt2", "er"} <= terms.keys())
        self.assertFalse({"study", "case"} & terms.keys())
        self.assertTrue(0.17 <= C.SIM_MIN <= 0.18)
        self.assertEqual(C.SIM_TOP_K, 4)
        self.assertGreaterEqual(C.SIM_SHARED_MIN, 2)


class StructbioLinks(unittest.TestCase):
    """구조화학 ↔ 성좌(2026-12-12) — 모듈 ↔ 렌즈 · 본문 교차 참조/같은 표적 · 케이스 ↔ 논문. 모두 저장소에 적힌 글자에서만 나온 사실 엣지다."""

    @classmethod
    def setUpClass(cls):
        cls.data, cls.errs = C.build(sb_fixture(), today="2026-12-12")
        cls.sb = [e for e in cls.data["edges"] if e["a"].startswith("sb-") or e["b"].startswith("sb-")]
        cls.keys = {(e["rel"], e["a"], e["b"]) for e in cls.sb}
        cls.why = {(e["rel"], e["a"], e["b"]): e["why"] for e in cls.sb}

    def test_all_fact_and_no_errors(self):
        self.assertEqual(self.errs, [])
        self.assertTrue(self.sb)
        self.assertEqual({e["kind"] for e in self.sb}, {"fact"})
        self.assertFalse(any("sb-mod-09" in (e["a"], e["b"]) or "cn.none.not.here" in (e["a"], e["b"]) for e in self.sb), "저장소에 없는 id 는 잇지 않는다")

    def test_module_lenses(self):
        self.assertIn(("lens", "sb-mod-03", "lens:algebra"), self.keys)
        self.assertIn(("lens", "sb-mod-03", "lens:geometry"), self.keys)
        self.assertEqual(self.why[("lens", "sb-mod-03", "lens:algebra")], "구조화학 모듈의 수학 렌즈")
        self.assertEqual(sum(k[0] == "lens" and k[1] == "sb-mod-03" for k in self.keys), 2, "허용 밖 렌즈 이름(chemistry)은 버린다")

    def test_cross_references_and_same_target(self):
        self.assertIn(("link", "sb-case-01", "sb-mod-03"), self.keys)
        self.assertEqual(self.why[("link", "sb-case-01", "sb-mod-03")], "구조화학 본문의 교차 참조")
        pair = [e for e in self.sb if {e["a"], e["b"]} == {"sb-case-01", "sb-run-2026-0001"}]
        self.assertEqual(len(pair), 1, "서로 가리키고 표적도 같아도 선은 하나")
        self.assertEqual(pair[0]["why"], "구조화학 본문의 교차 참조 · 같은 표적 「abl1」")
        self.assertFalse(any({e["a"], e["b"]} == {"sb-case-01", "sb-case-02"} for e in self.sb), "표적이 다르면 잇지 않는다")
        self.assertIn(("link", "sb-case-01", "cn.id.cre.carbapenemase"), self.keys)
        self.assertEqual(self.why[("link", "sb-case-01", "cn.id.cre.carbapenemase")], "구조생물학 카드의 concepts")

    def test_case_to_paper_is_conservative(self):
        rel = {k[2]: self.why[k] for k in self.keys if k[0] == "related" and k[1] == "sb-case-01"}
        self.assertEqual(rel.get("paper-2026-0102"), "논문 초록에 표적·약 용어 「imatinib」", "한 낱말 약 이름은 초록에 3번 이상")
        self.assertEqual(rel.get("paper-2026-0104"), "논문 제목에 표적·약 용어 「ABL1」", "약어는 제목에서, 약 이름이 글 어딘가에 있을 때만")
        self.assertNotIn("paper-2026-0103", rel, "약어만 있는 논문은 잇지 않는다")
        self.assertNotIn("paper-2026-0105", rel, "한 낱말 약 이름이 초록에 2번뿐이면 잇지 않는다")
        self.assertNotIn("paper-2026-0101", rel, "본문이 이미 가리킨 논문은 link 하나로 둔다")
        self.assertEqual(self.why[("link", "sb-case-01", "paper-2026-0101")], "구조화학 본문이 가리키는 문서")
        self.assertFalse(any(k[0] == "related" and k[1] == "sb-case-02" for k in self.keys), "약 이름이 없는 케이스는 유전자 · 변이 약어만으로 잇지 않는다")

    def test_terms_and_match_rules(self):
        names, abbr = C.case_terms({"gene": "KRAS", "mutations": ["G12C", "g12d"], "pdb_ids": ["6OIM"],
                                    "drugs": ["sotorasib(소토라십, AMG 510)", "MRTX849", "abc(짧다)", "Trastuzumab deruxtecan(트라스투주맙 데룩스테칸)"]})
        self.assertEqual(names, ["trastuzumab deruxtecan", "sotorasib", "mrtx849"])
        self.assertEqual(abbr, ["KRAS", "G12C", "6OIM"])
        m = C.case_paper_match
        self.assertEqual(m(["sotorasib"], ["KRAS"], "Sotorasib for lung cancer", ""), ("t", "sotorasib"))
        self.assertIsNone(m(["sotorasib"], ["KRAS"], "KRAS in lung cancer", "nothing"))
        self.assertEqual(m(["sotorasib"], ["KRAS"], "KRAS in lung cancer", "treated with sotorasib"), ("t", "KRAS"))
        self.assertIsNone(m(["sotorasib"], ["KRAS"], "Krasnodar cohort", "treated with sotorasib"), "약어는 대소문자 · 낱말 경계를 지킨다")
        self.assertEqual(m(["trastuzumab deruxtecan"], [], "HER2 therapy", "Trastuzumab deruxtecan was given. Trastuzumab-deruxtecan again."),
                         ("a", "trastuzumab deruxtecan"))

    def test_cap_and_order(self):
        src = sb_fixture()
        src["structbio"][2]["drugs"] = ["sotorasib(소토라십)"]
        for i in range(10):
            src["papers"].append(paper(f"paper-2026-02{i:02d}", "Oncology", f"Sotorasib trial number {i}", "Abstract.", f"400002{i:02d}", pubdate=f"2026-0{i % 9 + 1}-01"))
        src["papers"].append(paper("paper-2026-0299", "Oncology", "Covalent inhibitors", "Sotorasib once. Sotorasib twice. Sotorasib thrice.", "40000299", pubdate="2026-12-01"))
        data, errs = C.build(src, today="2026-12-12")
        self.assertEqual(errs, [])
        got = [e["b"] for e in data["edges"] if e["rel"] == "related" and e["a"] == "sb-case-02"]
        self.assertEqual(len(got), C.SB_MAX_PER_CASE)
        self.assertNotIn("paper-2026-0299", got, "제목 일치가 초록 일치보다 먼저 찬다")

    def test_order_free(self):
        src = sb_fixture()
        rnd = random.Random(11)
        rnd.shuffle(src["papers"])
        rnd.shuffle(src["structbio"])
        other, errs = C.build(src, today="2026-12-12")
        self.assertEqual(errs, [])
        self.assertEqual(self.data["edges"], other["edges"])
        pos = lambda d: {n["id"]: (n["x"], n["y"], n["z"]) for n in d["nodes"]}   # noqa: E731
        self.assertEqual(pos(self.data), pos(other))

    def test_shared_terms_ignore_float_noise(self):
        # log 의 끝자리가 플랫폼마다 달라 사실상 같은 두 낱말의 순서가 PC 와 Actions 에서 뒤집혔다 — 9자리로 끊고 이름순.
        a = {"adhd symptoms": 0.2, "inattention": 0.2000000000001, "zeta": 0.5}
        b = {"adhd symptoms": 0.3, "inattention": 0.3, "zeta": 0.5}
        self.assertEqual(C.shared_terms(a, b), ["zeta", "adhd symptoms", "inattention"])


class MedicalDepth(unittest.TestCase):
    def test_medical_summary_is_short_and_never_uses_the_body(self):
        self.assertEqual(C.medical_summary(["처음 0.5 단위.", "둘째.", "셋째."]), "처음 0.5 단위. 둘째.")
        self.assertEqual(C.medical_summary("하나. 둘! 셋."), "하나. 둘!")
        self.assertEqual(len(C.medical_summary("가" * 192)), 180)
        self.assertEqual(C.medical_summary(None), "")

    def test_explicit_study_cues_preserve_text_and_priority(self):
        for title, abstract, expected in (
            # 제목이 밝힌 설계가 먼저다 — 초록의 낱말이 등급을 끌어올리지 못한다(2026-12-18)
            ("Review", "Consensus statement on screening", ("review", "Review")),
            ("Cohort", "Systematic Review of clinical trials", ("cohort", "Cohort")),
            ("Meta-analysis", "practice recommendations", ("meta", "Meta-analysis")),
            ("phase 3 trial", "mice", ("rct", "phase 3 trial")),
            ("Randomised controlled trial", "", ("rct", "Randomised controlled")),
            ("Cross-sectional study", "cell lines", ("cohort", "Cross-sectional")),
            ("Review", "murine models", ("review", "Review")),
            ("A review", "", ("review", "review")),
            ("systematic", "review", ("review", "review")),
            ("reviewer; non-randomized", "no design marker", ("other", "")),
            # 지침은 그 문서가 지침일 때만 — 초록이 지침을 언급만 하면 아니다(226편 중 65편이 그랬다)
            ("A Case Report of Ventricular Thrombus", "managed according to current guidelines", ("other", "")),
            ("Three-patient case series and review", "a retrospective cohort", ("other", "")),
            ("Outcome after surgery", "According to current guidelines, this retrospective cohort", ("cohort", "retrospective")),
            ("2021 ESC Guidelines for the diagnosis of X", "randomized trials were reviewed", ("guideline", "Guidelines")),
            ("Guideline-directed therapy after discharge", "A randomized trial", ("rct", "randomized")),
            ("Adherence to guidelines in sepsis care", "cross-sectional survey", ("cohort", "cross-sectional")),
            ("Sepsis care", "This clinical practice guideline provides recommendations", ("guideline", "This clinical practice guideline")),
            ("Guidelines for sepsis: a systematic review", "", ("meta", "systematic review")),
            ("Prevention of X: recommendations of the Advisory Committee", "", ("guideline", "recommendations of the")),
            ("Drug toxicities, Version 1.2019", "", ("guideline", "Version 1.2019")),
            ("Resistant hypertension: a scientific statement from the Association", "randomized", ("guideline", "scientific statement")),
            # 지침을 다룬 1차 연구는 그 연구 설계다 — 지침이 아니다(paper-2026-0637)
            ("Clinical Impact of the 2023 European Guidelines - A Single-Center Retrospective Study", "",
             ("cohort", "Retrospective")),
            ("Implementing the sepsis guidelines: a cluster randomized trial", "", ("rct", "randomized")),
            ("Guidelines for response criteria in clinical trials of lymphoma", "", ("guideline", "Guidelines")),
            ("Practice parameter: diagnosis of dementia (an evidence-based review)", "", ("guideline", "Practice parameter")),
        ):
            with self.subTest(title=title):
                self.assertEqual(C.study_design(title, abstract), expected)

    def test_gene_and_mutation_must_be_paired(self):
        match = C.case_paper_match
        for gene, mutation in (("KRAS", "G12C"), ("EGFR", "T790M"), ("ABL1", "T315I")):
            self.assertEqual(match([], [gene, mutation], gene + "-" + mutation, ""), ("t", gene + " " + mutation))
        self.assertEqual(match([], ["KRAS", "G12D"], "", "KRAS mutations, comprising p.G12D"), ("a", "KRAS G12D"))
        for title, abstract in (("KRAS", "G12D"), ("KRAS G12C", ""), ("KRAS. EGFR G12D", ""),
                                ("KRAS G12DX", ""), ("KRAS 6OIM", "")):
            self.assertIsNone(match([], ["KRAS", "G12D", "6OIM"], title, abstract))
        data, _ = C.build(sb_fixture(), today="2026-12-12")
        self.assertEqual([e["why"] for e in data["edges"] if e["rel"] == "variant"], ["논문 제목에 유전자·변이 조합 「KRAS G12C」"])

    def test_atlas_references_track_citations_and_specific_genome_terms(self):
        src = fixture()
        concept = next(iter(src["concepts"]))
        src["concepts"][concept].update(summary=["요약."], tags=["ecg"])
        src["atlas"] = [{"id":"lesion", "title":"병변", "en":"Scaphoid fracture (wrist)", "concepts":[concept, "missing"]}]
        src["genomics"][0].update(tags=["plasmid", "study", "network"], _body="alternative splicing")
        prep = src["prep"][0]
        src["lab"] = [{"id":"lab", "kind":"roadmap"}]
        prep.update(tags=["ecg"], related=["lab", "missing"], _body=concept + " " + src["papers"][0]["id"])
        src["papers"] += [
            {"id":"p", "title":"ECG and scaphoid fractures", "abstract":"Alternative splicing. Alternative splicing."},
            {"id":"noise", "title":"Study network: wrist", "abstract":"One plasmid. Two plasmids."},
        ]
        data, errs = C.build(src, today="2026-12-12")
        self.assertFalse(errs)
        by = {n["id"]:n for n in data["nodes"]}
        self.assertEqual(by[concept]["summary"], "요약.")
        self.assertEqual((by["lesion"]["kind"], by["lesion"]["layer"], by["lesion"]["url"]),
                         ("atlas", 2, "atlas3d.html#lesion=lesion"))
        pairs = {(e["a"],e["b"]):e["why"] for e in data["edges"] if e["kind"] == "fact" and e["rel"] != "sim"}
        self.assertIn(("lesion",concept), pairs)
        self.assertIn("scaphoid fracture", pairs["lesion","p"])
        self.assertIn("초록", pairs[src["genomics"][0]["id"],"p"])
        self.assertIn("ecg", pairs[prep["id"],"p"])
        self.assertIn("본문", pairs[prep["id"],concept])
        self.assertIn("related", pairs[prep["id"],"lab"])
        self.assertIn((prep["id"],src["papers"][0]["id"]), pairs)
        self.assertFalse(any("noise" in pair for pair in pairs))

    def test_anchor_caps_and_stable_order(self):
        cards = {"genomics":[{"id":"genome", "tags":["plasmid"]}], "prep":[{"id":"track", "tags":["ecg"]}]}
        papers = [{"id":str(i), "title":"Plasmid and ECG", "pubdate":"2020"} for i in range(12)]
        first = C.anchor_edges(cards, papers, set())
        self.assertEqual(first, C.anchor_edges(cards, papers[::-1], set()))
        self.assertEqual(sum(e["a"] == "genome" for e in first), 6)
        self.assertEqual(sum(e["a"] == "track" for e in first), 8)


class ResearchAtlas(unittest.TestCase):
    def test_conflicts_are_not_edges(self):
        papers = [dict(id="a", title="Drug A in sepsis", abstract="Patients with X. Results: improved."),
                  dict(id="b", title="Drug A in septic shock",
                       abstract="Background: benefit was expected. Conclusions: no significant difference in survival.")]
        pairs = [dict(a="b", b="a", score=.5, terms=["one","two"], kind="fact", rel="sim")]
        before = json.dumps(pairs)
        found = C.detect_conflicting_evidence(papers, pairs)
        self.assertEqual(found, C.detect_conflicting_evidence(list(reversed(papers)), pairs))
        self.assertEqual(len(found), 1)
        self.assertEqual(found[0]["kind"], "hypothesis")
        self.assertEqual(found[0]["verification_status"], "needs_fulltext_review")
        self.assertEqual(json.dumps(pairs), before)
        self.assertEqual((found[0]["cueA"], found[0]["cueB"]), ("improved", "no significant difference"))
        self.assertEqual(C.detect_conflicting_evidence(papers, []), [])
        self.assertEqual(C.comparison_cues(papers[0]["abstract"])["populationCue"], "Patients with X")
        self.assertFalse(C.comparison_cues(""))

    def test_conflicts_read_the_verdict_not_the_background(self):
        """2026-12-18 실측: 상충 후보 1위가 같은 지침의 2016 · 2021판이었고, 배경 문장의 낱말로 방향이 정해졌다."""
        def found(*papers):
            pairs = [dict(a=papers[0]["id"], b=papers[1]["id"], score=.5, terms=["one", "two"])]
            return C.detect_conflicting_evidence(list(papers), pairs)
        good = dict(id="g", title="Trial of drug A", abstract="Conclusions: drug A improved survival.")
        bad = dict(id="n", title="Cohort of drug A", abstract="Conclusions: drug A showed no benefit.")
        self.assertEqual(len(found(good, bad)), 1)
        # 지침 · 종설은 여러 결과를 모은 문서라 뺀다
        guide = dict(id="n", title="2021 Society Guidelines for the Management of X",
                     abstract="Conclusions: no benefit of routine use.")
        self.assertEqual(found(good, guide), [])
        self.assertEqual(found(good, dict(bad, title="Drug A: a narrative review")), [])
        # 판 · 연도만 다른 같은 문서
        self.assertEqual(C.edition_key("2016 Heart Registry Report"), C.edition_key("Heart Registry Report: 2021 Update"))
        self.assertEqual(found(dict(good, title="2016 Heart Registry Report"),
                               dict(bad, title="Heart Registry Report: 2021 Update")), [])
        # 배경 문장의 낱말은 방향이 아니다 — 결론 구간만 본다
        background = dict(id="n", title="Cohort of drug A", abstract=(
            "Background: earlier work reported increased risk. Methods: registry. Results: 40 events. "
            "Conclusions: drug A improved survival."))
        self.assertEqual(found(good, background), [])
        self.assertEqual(C.verdict_text("One. Two. Three."), "Two. Three.")
        self.assertEqual(C.verdict_text("Conclusion: early. INTERPRETATION: late."), "late.")
        # 병명 · 비열등성은 방향 단서가 아니다
        for text in ("heart failure with reduced ejection fraction", "was non-inferior to", "was not inferior to"):
            with self.subTest(text=text):
                self.assertFalse(C.OPPOSED[0].search(text) or C.OPPOSED[1].search(text))
        self.assertTrue(C.OPPOSED[1].search("was inferior to") and C.OPPOSED[0].search("reduced mortality"))

    def test_bridges_need_a_recorded_link_not_similarity(self):
        """2026-12-18 실측: 「확증」 1,168쌍 중 1,081쌍이 「A 와 비슷한 B 가 C 와도 비슷하다」였다."""
        papers = [dict(id=x, kind="paper", topic="T") for x in "ac"]
        review = dict(id="b", kind="paper", topic="T", studyType="review")
        note = dict(id="note", kind="concept")
        vecs = {"a": {"one": .6, "two": .6}, "c": {"one": .6, "two": .6}}
        sim = [dict(a=x, b="b", kind="fact", rel="sim") for x in "ac"]
        out = C.paper_bridge_analysis(papers + [review, note], sim, papers, vecs)
        self.assertEqual(out["bridgeHubs"], [])
        self.assertEqual([r["graphHops"] for r in out["hypothesisBridges"]], [2])
        linked = [dict(a=x, b="note", kind="fact", rel="related") for x in "ac"]
        out = C.paper_bridge_analysis(papers + [review, note], sim + linked, papers, vecs)
        self.assertEqual([h["id"] for h in out["bridgeHubs"]], ["note"])
        # 한쪽만 기록이고 다른 쪽이 유사도면 중점이 아니다
        half = [dict(a="a", b="b", kind="fact", rel="related"), dict(a="c", b="b", kind="fact", rel="sim")]
        self.assertEqual(C.paper_bridge_analysis(papers + [review, note], half, papers, vecs)["bridgeHubs"], [])

    def test_gaps_need_text_on_both_sides(self):
        """2026-12-18 실측: 연구 공백 60쌍 중 54쌍이 초록 없는 카드였다(제목 낱말 하나로 유사도 1.00)."""
        long = "word " * 60
        papers = [dict(id="a", kind="paper", topic="T", title="Trial of A", abstract=long),
                  dict(id="c", kind="paper", topic="T", title="Cohort of A", abstract=long),
                  dict(id="t", kind="paper", topic="T", title="A in myeloma", abstract="(초록 없음)"),
                  dict(id="r", kind="paper", topic="T", title="Retraction: Trial of A", abstract=long)]
        self.assertEqual(C.thin_papers(papers), {"t", "r"})
        self.assertEqual(C.thin_papers([dict(id="x", title="Correction to: X", abstract=long),
                                        dict(id="y", title="Corrective surgery", abstract=long)]), {"x"})
        vecs = {p["id"]: {"myeloma": 1.} for p in papers}
        def gaps(nodes=papers, **kw):
            out = C.paper_bridge_analysis(nodes, [], papers, vecs, **kw)
            return [(g["a"], g["c"]) for g in out["researchGaps"]]
        self.assertEqual(len(gaps()), 6)                                 # 거르지 않으면 모든 쌍이 공백
        self.assertEqual(gaps(thin=C.thin_papers(papers)), [("a", "c")])
        typed = [dict(p, studyType="guideline" if p["id"] in "ac" else "rct") for p in papers]
        self.assertNotIn(("a", "c"), gaps(typed))                        # 지침끼리는 연구 공백이 아니다
        self.assertIn(("a", "r"), gaps(typed))

    def test_citation_and_path(self):
        self.check_js("""
const graph = {nodes:[...data.nodes,card('older','paper',{year:1990}),card('late','paper',{year:2012,cites:['p']})],
 edges:[...data.edges,edge('s','b','link')]};
graph.nodes=graph.nodes.map(n=>n.id==='p'?{...n,cites:['older']}:n);
const lines=R.buildCitationLineage(graph,'p');
assert.deepEqual(lines.map(n=>n.relation),['cited','focus','similar','citing']);
assert.deepEqual(lines.map(n=>n.year),[1990,2001,2011,2012]);
assert.deepEqual(R.molecularClinicalPath(graph,'g').map(n=>n.id),['g','s','b','c','p']);
graph.edges.at(-1).kind='hypothesis';
assert.deepEqual(R.molecularClinicalPath(graph,'g').map(n=>n.gap),[false,false,true,true,true]);
""")

    def test_blank_map(self):
        self.check_js("""
const nodes=['a','b','c','d'].map((id,i)=>card(id,i%2?'basic':'concept',{topic:'T'}));
const m=R.computeKnowledgeBlankMap({nodes,edges:[edge('c','b','root'),edge('c','d','link','', 'hypothesis')],
 events:[{kind:'answer',qid:'q',ok:true,ms:80000,conf:1},{kind:'answer',objective:'a',ok:true,ms:100000,conf:1},
 {kind:'answer',objective:'c',ok:false},{kind:'answer',objective:'c',ok:false}],qidObjectives:{q:'a'},
 audit:[{id:'a',review_status:'reviewed'}]});
assert.equal(m.rows[0].coveragePct,50); assert.equal(m.unseenCount,2);
assert.equal(m.fragileMastery[0].id,'a'); assert.equal(m.slowUnits[0].medianMs,90000);
assert.equal(m.repeatedBasicMechanisms[0].id,'b'); assert.equal(m.unlinkedBasicCount,1);
assert.equal(m.unlinkedBasic[0].id,'d'); assert.equal(m.unverifiedEvidenceCount,3);
""")

    """실제 콘텐츠·브라우저·학습 기록에 의존하지 않는 작은 그래프."""

    def test_paper_excerpts_are_literal_and_shared(self):
        from paper_evidence import evidence_fields, authors_short
        src = fixture()
        p = src["papers"][0]
        p.update(authors=["Jumper John", "Smith Jane"], journal="Long journal " * 6,
                 title="A randomized controlled trial", abstract="267 patients (n = 1,261). HR 0.78, p < 0.001")
        data, errors = C.build(src, today="2026-12-12")
        self.assertFalse(errors)
        node = next(n for n in data["nodes"] if n["id"] == p["id"])
        self.assertEqual(node["sub"], p["journal"])
        self.assertEqual(node["authorsShort"], "Jumper J et al.")
        self.assertEqual(authors_short([]), "")
        self.assertEqual(authors_short(["Trial Group"]), "Trial Group")
        fields = evidence_fields(p["title"], p["abstract"])
        self.assertEqual(fields, dict(studyType="rct", studyCue="randomized controlled",
                                      sampleCue="n = 1,261", statCue="HR 0.78"))
        for k, v in fields.items():
            self.assertEqual(node[k], v)
        for text, sample, stat in (("267 patients, AUC 0.91", "267 patients", "AUC 0.91"),
                                   ("n = 312 (p < 0.001)", "n = 312", "p < 0.001"),
                                   ("in 2021 or 2022, 0.5 patients/day", "", ""),
                                   ("40 patient-years, P = .043", "", "P = .043"),
                                   ("n = 1.5; RR 0·67", "", "RR 0·67"), ("", "", "")):
            cues = evidence_fields("n = 200 HR 0.8", text)
            self.assertEqual((cues["sampleCue"], cues["statCue"]), (sample, stat))

    def test_bridge_session_uses_only_real_cross_topic_roots(self):
        self.check_js(r"""
const g={nodes:[card("a","concept",{topic:"X"}),card("c","concept",{topic:"Y"}),card("b","basic")],
         edges:[edge("a","b","root"),edge("c","b","root"),edge("a","c","link")]};
const exam = {a:[{id:"k",src:"kmle"}],c:[{id:"u",exam:"usmle"}]};
const quizzes = {a:[{q:"Q",a:"A"},{q:"Q2",a:"A2"}],c:[{q:"Z",a:"C"}]};
function build(id) { return R.buildConstellationBridgeSession(id,R.factIndex(g),exam,quizzes); }
const s = build("a");
assert.equal(s.mechanism,"b");
assert.equal(s.items.length,5);
assert.deepEqual(s.items.map(q=>q.objective),["a","c","a","c","a"]);
assert.deepEqual(s,build("a"));
assert.deepEqual(build("b").items,s.items);
assert.equal(s.contrasts[1].focus,"Z");
quizzes.c.push(...Array(9).fill({q:"Z",a:"C"}));
assert.equal(build("c").items.length,8);
g.nodes[1].topic="X";
assert.equal(build("a"),null);
g.nodes[1].topic="Y";
g.edges[0].kind="hypothesis";
assert.equal(build("a"),null);
assert.equal(build("b"),null);
""")


    def test_bridge_inspection_and_source_pack(self):
        self.check_js(r"""
const fixture = {nodes:[card("A","paper",{year:2010}),card("C","paper"),card("B","concept")],
  edges:[edge("A","B","link","first"),edge("C","B","link","second")]};
const check = () => R.inspectPaperBridge(R.factIndex(fixture),fixture,"C","A");
assert.equal(check().kind,"verified_bridge");
assert.deepEqual(check().factPath.steps.map(e=>e.why),["second","first"]);
assert.equal(R.inspectPaperBridge(R.factIndex(fixture),fixture,"A","B"),null);
fixture.edges[1] = edge("C","B","principle","guess","hypothesis");
assert.equal(check().kind,"hypothesis_bridge");
assert.equal(check().factPath,null);
assert.deepEqual(check().hypothesisPath.ids,["C","B","A"]);
fixture.edges.pop();
assert.equal(check().kind,"unclassified");
const gap = {a:"A",c:"C",gapId:"pair",relatedNotes:["B","missing"],disconnectReasons:["no hub"],
             gapTension:55,openalexQuery:"search",pubmedQuery:"query"};
fixture.discoveries = {researchGaps:[gap]};
assert.equal(check().kind,"research_gap");
const pack = R.buildGapSourcePack(R.factIndex(fixture),check().gap,"검토");
assert.equal(pack.anchors[0].year,2010);
assert.equal(pack.anchors[1].doi,"");
assert.deepEqual(pack.relatedNotes.map(n=>n.id),["B"]);
assert.equal(pack.gap_priority_score,55);
const md = R.gapPackToMarkdown(pack);
for (const s of ["## 중심 물음","## 한 줄 가설","검토","query","no hub","search"]) assert(md.includes(s));
assert.equal(fixture.edges.length,1);
""")


    def test_bridge_inspection_ignores_similarity_hubs(self):
        """글자 유사도(rel "sim")로만 이어진 중간 논문은 중점이 아니다 — 파이썬 쪽 paper_bridge_analysis 와 같은 규칙."""
        self.check_js(r"""
const fixture = {nodes:[card("A","paper"),card("C","paper"),card("B","paper",{studyType:"review"})],
  edges:[edge("A","B","sim"),edge("C","B","sim")]};
const check = () => R.inspectPaperBridge(R.factIndex(fixture),fixture,"A","C");
assert.equal(check().kind,"unclassified");
assert.deepEqual(check().hubs,[]);
fixture.edges[1] = edge("C","B","related");
assert.equal(check().kind,"unclassified");
fixture.edges[0] = edge("A","B","related");
assert.equal(check().kind,"verified_bridge");
""")

    def test_basket_comparison_and_citations(self):
        self.check_js(r"""
const p = card("paper-2026-0001","paper",{year:2010,sub:"J & J",title:"A | B\n100% {x}",
  authorsShort:"Jumper J et al.",sampleCue:"n = 1,261",statCue:"p < 0.001",studyType:"rct",doi:"a_b",pmid:"42"});
const q = card("q","paper",{title:"Unknown",date:"2026-12-12"});
const mixed = [q, card("hidden","structbio"), p, card("y","paper",{year:2001})];
const before = JSON.stringify(mixed);
const md = R.comparisonTableMd(mixed), van = R.citationsVancouver(mixed), bib = R.citationsBibtex(mixed);
for (const out of [md, van, bib]) {
  assert(out.indexOf("2001") < out.indexOf("2010") && out.indexOf("2010") < out.indexOf("Unknown"));
  assert(!/hidden|undefined|null|2026-12-12/.test(out));
}
assert(md.includes("A \\| B 100% {x} | J & J | RCT | n = 1,261 | p < 0.001 | PMID 42 / DOI a_b"));
assert(md.endsWith("| — | Unknown | — | — | — | — | — | — | — | — | — | — |"));
assert(van.includes("2. Jumper J et al. A | B 100% {x}. J & J. 2010. doi: a_b. PMID: 42."));
assert(van.endsWith("3. Unknown."));
assert(bib.includes("@article{paper_2026_0001,") && bib.includes("100\\% \\{x\\}") && bib.includes("J \\& J"));
assert(bib.includes("author = {{Jumper J} and others}") && bib.includes("pmid = {42}"));
assert(!bib.split("@article{q,")[1].includes("year"));
assert.equal(JSON.stringify(mixed), before);
for (const render of [R.comparisonTableMd, R.citationsVancouver, R.citationsBibtex])
  assert.equal(render([card("b","concept")]), "");
""")

    def test_cross_page_toggle_preserves_ids_and_limits(self):
        self.check_js(r"""
const catalog = new Set(["p"]), other = Array.from({length:9},(_,i)=>"s"+i);
const clean = R.cleanBasket(["", "s0", null, ...other]);
assert.deepEqual(clean, other);
assert.deepEqual(R.toggleBasket(clean, "p", catalog).ids, [...other,"p"]);
assert.deepEqual(R.toggleBasket([...other,"p"], "p", catalog).ids, other);
assert(R.toggleBasket([...other,"q"], "p", catalog).error);
assert(R.toggleBasket([], "unregistered", catalog).error);
""")

    def test_publication_year_is_not_scrape_year(self):
        src = fixture()
        p, q = src["papers"][:2]
        p.update(pubdate="", title=p["title"] * 4)
        q.update(pubdate="2005-04")
        bundle, errors = C.build(src, today="2026-12-11")
        self.assertFalse(errors)
        by = {n["id"]: n for n in bundle["nodes"]}
        self.assertIsNone(by[p["id"]]["year"])
        self.assertEqual(by[q["id"]]["year"], 2005)
        for key in ("title", "date", "pmid"):
            self.assertEqual(by[p["id"]][key], p[key])
        self.assertEqual(by[p["id"]]["doi"], "")

    def check_js(self, checks):
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        src = (DOCS / "constellation-research.js").read_text(encoding="utf-8")
        self.assertNotRegex(src, r"\b(?:document|window|localStorage)\b")
        setup = r"""
const assert = require("node:assert/strict"), R = MEDKOS_CZ_RESEARCH;
const card = (id, kind, attrs) => ({id, kind, title:id, ...attrs});
const edge = (a,b,rel,why=rel,kind="fact") => ({a,b,rel,why,kind});
const data = {nodes:[
  card("c","concept"), card("b","basic"), card("s","structbio",{sub:"case"}),
  card("g","genomics"), card("m","math"), card("l","lens"), card("t","prep"),
  card("p","paper",{year:2001,landmark:true,citations:0,date:"2026-12-10"}),
  card("q","paper",{year:2011}), card("u","paper",{year:null}),
  card("alone","paper",{year:1999}), card("h","paper",{year:2010}),
  card("r","reasoning"), card("branch","hyp"), card("mine","mine"), card("free","free")
], edges:[
  edge("c","b","root"), edge("s","c","link"), edge("s","g","link"),
  edge("b","m","link"), edge("m","l","lens"), edge("g","t","link"),
  edge("c","u","related","undated"), edge("p","c","related","term"), edge("p","q","sim","shared words"),
  edge("c","h","seed","speculative","hypothesis"), edge("c","r","seed","idea","hypothesis")
]};
const original = JSON.stringify(data), all = R.factIndex(data, null);
const ids = graph => graph.nodes.map(n=>n.id);
"""
        script = src + "\n" + setup + checks + "\nassert.equal(JSON.stringify(data),original);"
        r = subprocess.run([node, "-"], input=script, capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)

    def test_atlas_axis_preserves_first_five_and_becomes_a_medical_target(self):
        self.check_js("""
const atlas = {...data, nodes:data.nodes.concat(card("lesion","atlas")),
  edges:data.edges.concat(edge("lesion","c","link"),edge("lesion","h","related"))};
const index = R.factIndex(atlas);
assert.deepEqual(R.coverage(index,["h"]),[0,0,1,0,0,1]);
assert.deepEqual(R.medicalPaths(index,"h")[0].ids,["h","lesion"]);
assert(ids(R.projectGraph(atlas,{scope:"research"})).includes("lesion"));
assert(!ids(R.projectGraph(atlas,{scope:"study"},new Set())).includes("lesion"));
assert.match(R.briefing(index,["c","p"]), /3D 해부·병변/);
""")

    def test_study_design_filter_applies_to_graph_index_paths_and_brief(self):
        self.check_js("""
const typed = {...data,nodes:data.nodes.map(n=>n.id==="p" ? {...n,studyType:"rct",studyCue:"clinical trial"} : n)};
const graph = R.projectGraph(typed,{scope:"research",design:"rct"});
assert.deepEqual(ids(graph),["c","b","s","g","m","l","p"]);
assert.deepEqual(R.studyCounts(graph.nodes),{guideline:0,meta:0,rct:1,cohort:0,preclinical:0,review:0,other:0});
assert.deepEqual(R.playbackYears(typed,{design:"rct"}),[2001]);
const idx = R.factIndex(typed,null,"rct");
assert.deepEqual(R.chronology(idx,"c").map(r=>r.node.id),["p"]);
assert.deepEqual(R.medicalPaths(idx,"q"),[]);
assert.match(R.briefing(idx,["p","c"]),/rct.*clinical trial/);
assert(!R.factIndex(typed,1999,"rct").by.has("p"));
""")

    def test_cross_bridge_fact_bounds_hubs_and_shortest_ties(self):
        self.check_js("""
const group = (id,topic)=>card(id,"concept",{topic});
const mix = {nodes:[group("a","A"),group("b","B"),group("c","B"),group("d","B"),group("far","B"),
    group("x","X"),group("y","X"),group("z","X"),card("tomorrow","paper",{year:2025})],
  edges:[edge("b","a","link"),edge("a","x","link"),edge("a","y","link"),
    edge("x","c","link"),edge("y","c","link"),edge("x","z","link"),edge("z","d","link"),
    edge("d","far","link"),edge("a","far","seed","guess","hypothesis"),
    edge("a","tomorrow","related"),edge("tomorrow","far","related")]};
const find = d=>R.crossBridge(R.factIndex(d,2020),"A","B");
const out = find(mix);
assert.deepEqual(out.direct.map(r=>r.ids),[["a","b"]]);
assert.deepEqual(out.hubs.map(r=>r.id),["x","y"]);
assert.deepEqual(out.paths.map(r=>r.ids),[["a","b"],["a","x","c"],["a","x","z","d"]]);
assert.deepEqual(out,find({nodes:mix.nodes.slice().reverse(),edges:mix.edges.slice().reverse()}));
assert(R.crossBridge(R.factIndex(mix),"A","B").paths.some(r=>r.ids.includes("tomorrow")));
assert.deepEqual(R.crossBridge(R.factIndex(mix),"A","A"),{direct:[],hubs:[],paths:[],via:[]});
assert.deepEqual(out.via.map(r=>r.ids),[["a","x","c"],["a","x","z","d"]]);
assert.deepEqual(R.crossBridge(all,"구조생물학","유전체학").paths[0].ids,["s","g"]);
const many = {nodes:[group("a","A")], edges:[]};
for (let i=8;i>0;i--) { many.nodes.push(group("b"+i,"B")); many.edges.push(edge("a","b"+i,"link")); }
assert.equal(find(many).direct.length,8);
assert.deepEqual(find(many).paths.map(r=>r.ids[1]),["b1","b2","b3","b4","b5"]);
""")

    def test_scopes_and_layers_filter_the_graph_before_rendering(self):
        self.check_js("""
const state = {scope:"research"};
const v = R.projectGraph(data, state);
assert.deepEqual(ids(v), ["c","b","s","g","m","l","p","q","u"]);
assert(v.edges.every(e=>e.kind==="fact" && ids(v).includes(e.a) && ids(v).includes(e.b)));
assert.deepEqual(ids(R.projectGraph(data,{...state,isolated:true})),ids(v).concat("alone","h"));
const expanded = R.projectGraph(data,{...state,expand:true});
assert.deepEqual(ids(expanded), ids(data).filter(id=>id!=="alone"));
assert(expanded.edges.some(e=>e.kind==="hypothesis"));
const review = R.studyNeighbors(data, ["c"]);
const study = R.projectGraph(data, {scope:"study",expand:true,isolated:true,year:1999}, review);
assert.deepEqual(ids(study), ["c","b","s","p","u"]);
assert(study.edges.every(e=>e.kind==="fact" && e.rel!=="sim"));
assert.deepEqual(ids(R.projectGraph(data,{scope:"study"},new Set())),["c","b"]);
""")

    def test_vertical_layers_disjoint_evidence_and_lens_topics(self):
        self.check_js("""
const g = {nodes:[card("lens:x","lens"),card("a","basic",{topic:"A"}),card("b","concept",{topic:"B"}),
  card("s","genomics",{topic:"G"}),card("v","atlas",{topic:"A"}),card("w","paper",{topic:"A",studyType:"rct"}),
  card("z","paper",{topic:"A",studyType:"guideline"}),card("guess","concept",{topic:"C"}),card("other","concept",{topic:"D"})],
  edges:[edge("lens:x","a","lens"),edge("a","b","root"),edge("a","s","link"),edge("b","v","link"),
         edge("w","a","related"),edge("z","b","related"),edge("a","guess","principle","term","hypothesis"),
         edge("a","w","seed","a guess","hypothesis"),edge("a","other","link","candidate","candidate")]};
function check(x) {
  const f=R.factIndex(x), full=R.translationalChain(f,"a",{includeHyp:true});
  assert.deepEqual(R.translationalChain(f,"a").map(l=>l.items.map(i=>i.id)),[["lens:x"],["s"],["a"],["b","v"],["z","w"]]);
  assert(full[3].items.find(i=>i.id==="guess").principle);
  assert(full[4].items.every(i=>!i.hyp));
  assert(!R.projectGraph(x,{scope:"research",expand:true}).edges.some(e=>e.kind==="candidate"));
  const lenses=R.lensSpecialties(x,[{key:"x",ko:"X"},{key:"y",ko:"Y"}]);
  assert.equal(lenses[0].count,5);
  assert.deepEqual(lenses[0].topics.map(t=>[t.topic,t.fact,t.hypothesis]),[["A",2,0],["B",1,0],["C",0,1],["G",1,0]]);
  assert.equal(lenses[1].count,0);
  return [full,lenses];
}
assert.deepEqual(check(g),check({nodes:g.nodes.slice().reverse(),edges:g.edges.slice().reverse()}));
assert(R.translationalChain(all,"absent").every(l=>!l.items.length));
""")

    def test_transfer_paths_idf_direct_paper_and_distance(self):
        self.check_js("""
const notes=[["a","X"],["b","Y"],["c","Z"],["d","X"],["e","W"],["f","F"],["g","G"],["h","H"],["i","I"]];
const g={nodes:notes.map(([id,topic])=>card(id,"concept",{topic})).concat(
    card("rare","basic"),card("common","basic"),card("p","paper"),card("q","paper"),card("lens:x","lens")),
  edges:[edge("a","rare","root"),edge("rare","b","root"),edge("a","common","root"),edge("c","common","root"),
    edge("d","common","root"),edge("a","e","link"),edge("e","a","link"),edge("p","a","related"),
    edge("p","e","related"),edge("a","q","related"),edge("q","f","related"),edge("q","g","related"),
    edge("a","lens:x","lens"),edge("lens:x","e","lens"),edge("lens:x","h","lens"),
    edge("a","i","link","guess","hypothesis"),edge("p","i","related","term","hypothesis")]};
const index=R.factIndex(g), get=(idx,pos)=>R.learningTransferPaths(idx,"a",pos).paths;
const rows=get(index);
assert.deepEqual(rows.map(x=>x.id),["e","b","f","g","c"]);
assert.equal(rows[0].score,2.75);assert.deepEqual(rows[0].ids,["a","e"]);
assert.equal(rows[1].score,.5);assert(rows[1].score>rows[4].score);
assert.deepEqual(rows[2].ids,["a","q","f"]);
const pos=new Map([["a",[0,0,0]],["g",[0,3,4]],["f",[50,0,0]]]);
const ranked=get(index,pos);assert.equal(ranked[1].id,"g");assert.equal(ranked[1].distance,5);
assert.deepEqual(ranked,get(R.factIndex({nodes:g.nodes.slice().reverse(),edges:g.edges.slice().reverse()}),pos));
const hub=R.learningTransferPaths(index,"common").hubByTopic;
assert.deepEqual(hub.map(r=>[r.topic,r.items.map(n=>n.id)]),[["X",["a","d"]],["Z",["c"]]]);
assert(!R.learningTransferPaths(index,"missing").paths.length);
""")

    def test_principle_layer_never_changes_the_fact_index(self):
        self.check_js("""
const g = {...data, edges:data.edges.concat(edge("alone","l","principle","term","hypothesis"))};
const state = {scope:"research",principle:true};
const mid = R.projectGraph(g, state);
assert(mid.edges.some(e=>e.rel==="principle"));
assert(mid.edges.every(e=>e.kind==="fact" || e.rel==="principle"));
assert(R.projectGraph(g,{scope:"research",expand:true}).edges.some(e=>e.rel==="principle"));
assert(!ids(R.projectGraph(g,{scope:"research"})).includes("alone"));
assert(!ids(R.projectGraph(g,{...state,year:1998})).includes("alone"));
assert(!ids(R.projectGraph(g,{...state,design:"rct"})).includes("alone"));
assert(R.playbackYears(g,state).includes(1999));
assert(!R.playbackYears(g,{}).includes(1999));
assert(!R.factIndex(mid).adj.get("alone").length);
assert(R.projectGraph(g,{...state,scope:"study"},new Set(["alone","l"])).edges.every(e=>e.kind==="fact"));
""")

    def test_year_cutoff_and_unique_paper_chronology(self):
        self.check_js("""
assert.deepEqual(R.yearRange(data.nodes),{min:1999,max:2011});
assert.equal(R.yearRange([all.by.get("c"),all.by.get("u")]),null);
assert.deepEqual(R.playbackYears(data,{}),[2001,2011]);
assert.deepEqual(R.playbackYears(data,{isolated:true}),[1999,2001,2010,2011]);
assert.deepEqual(R.playbackYears(data,{expand:true}),[2001,2010,2011]);
assert.deepEqual(R.playbackYears({...data,edges:[edge("p","q","sim"),edge("p","u","sim")]},{}),[2011]);
const early = R.projectGraph(data,{scope:"research",year:2001});
assert.deepEqual(ids(early), ["c","b","s","g","m","l","p"]);
assert(!early.edges.some(e=>e.rel==="sim"));
const extra = R.factIndex({...data,edges:data.edges.concat(edge("c","p","related","second"))});
const rows = R.chronology(extra,"c");
assert.deepEqual(rows.map(r=>r.node.id),["p","u"]);
assert.deepEqual(rows[0].reasons,["term","second"]);
assert.match(R.paperInfo(rows[0].node), /2001년.*랜드마크.*인용 0회/);
assert.match(R.paperInfo(rows[1].node), /발행연도 미상.*인용 수 미상/);
assert.deepEqual(R.chronology(R.factIndex(data,2000),"c"),[]);
""")

    def test_coverage_is_unique_two_hop_facts_only(self):
        self.check_js("""
assert.deepEqual(R.coverage(all,["c"]),[2,1,0,3,1]);
assert.deepEqual(R.coverage(R.factIndex(data,2001),["c","c"]),[2,1,0,1,1]);
assert.deepEqual(R.coverage(all,["c","s"]),[1,1,0,3,2]);
assert.deepEqual(R.coverage(all,["alone"]),[0,0,0,0,0]);
assert.deepEqual(R.coverage(all,["h"]),[0,0,0,0,0]);
assert.equal(R.gaps([1,1,0,1,0]),"임상 정리본 · 수학·AI/연구 트랙");
""")

    def test_basket_paths_are_atomic_and_deduplicated(self):
        self.check_js("""
assert.deepEqual(R.cleanBasket(["p","gone","p","b"],all.by),["p","b"]);
assert.deepEqual(R.cleanBasket({},all.by),[]);
assert.deepEqual(R.addBasket(["p"], ["p","c","b"],all.by),{ids:["p","c","b"],added:2});
assert(R.addBasket([], ["p","unknown"], all.by).error);
const ten = R.cleanBasket(ids(data),all.by);
assert.equal(ten.length,10);
assert(R.addBasket(ten.slice(0,9),ten.slice(9).concat("alone"),all.by).error);
assert.equal(ten.length,10);
""")

    def test_transfer_preserves_existing_notes_and_drafts(self):
        self.check_js("""
const old = {id:"q",note:"메모",added:"before"}, track = all.by.get("t");
const state = {papers:{t:{q:old},other:{u:{id:"u"}}},active:"other",draft:{t:"초안"},meta:{label:"보관"}};
const cards = ["c","q","p","p"].map(id=>all.by.get(id));
const out = R.transfer(state,track,cards,"now");
assert.deepEqual(out.added,["p"]);
assert.deepEqual(out.state.papers.t.p,{id:"p",title:"p",date:"2026-12-10",note:"",added:"now"});
assert.deepEqual(out.state.papers.t.q,old);
assert.deepEqual(out.state.meta,{label:"보관",paperCount:3,updated:"now"});
assert.equal(out.state.active,"other");
assert.deepEqual(out.state.draft,{t:"초안"});
assert.equal(state.papers.t.p,undefined);
assert.equal(R.transfer(out.state,track,cards,"later").state,out.state);
assert.equal(R.transfer({papers:{t:[]}},track,cards,"now"),null);
assert.equal(R.transfer(state,all.by.get("p"),cards,"now"),null);
""")

    def test_briefing_only_lists_selected_facts_and_dates_in_order(self):
        self.check_js("""
const msg = R.briefing(all,["q","c","h","p"]);
assert.match(msg,/사실 연결 2건/);
assert.match(msg,/\\[sim\\] shared words/);
assert.match(msg,/\\[related\\] term/);
assert.doesNotMatch(msg,/speculative|undated|PMID|DOI/);
assert.match(msg,/2001년[\\s\\S]*2010년[\\s\\S]*2011년/);
assert.match(msg,/바구니 안에 없는 층 — 분자·구조\\/유전체 · 기초 기전 · 수학·AI\\/연구 트랙/);
assert.match(msg,/한두 걸음 더 따라가도 비어 있는 층 — 없음/);
""")

    def test_medical_paths_use_only_available_sim_steps_and_recorded_reasons(self):
        self.check_js("""
assert.deepEqual(R.medicalPaths(all,"q").map(p=>p.ids),[["q","p","c"]]);
assert.deepEqual(R.medicalPaths(all,"q")[0].steps.map(e=>e.why),["shared words","term"]);
assert.deepEqual(R.medicalPaths(R.factIndex(data,2010),"q"),[]);
for (const key of ["h","alone","b"]) assert.deepEqual(R.medicalPaths(all,key),[]);
const blocked = {...data,edges:data.edges.concat(edge("alone","l","lens"),
  edge("l","c","lens"),edge("alone","p","link"),edge("alone","q","sim","guess","hypothesis"))};
assert.deepEqual(R.medicalPaths(R.factIndex(blocked),"alone"),[]);
""")

    def test_medical_paths_shortest_distinct_targets_and_stable_ties(self):
        self.check_js("""
const edges = data.edges.concat(edge("q","u","sim"),edge("p","u","sim"),edge("q","s","link"),
  edge("u","s","link"),edge("u","g","link"),edge("q","b","related"));
const find = edges => R.medicalPaths(R.factIndex({nodes:data.nodes,edges}),"q").map(p=>p.ids);
assert.deepEqual(find(edges),[["q","b"],["q","s"],["q","p","c"]]);
assert.deepEqual(find(edges.slice().reverse()),find(edges));
const viaLater = {...data,edges:[edge("p","q","sim"),edge("q","s","related")]};
assert.equal(R.medicalPaths(R.factIndex(viaLater),"p").length,1);
assert.deepEqual(R.medicalPaths(R.factIndex(viaLater,2005),"p"),[]);
""")


class BayesLab(unittest.TestCase):
    def check_js(self, assertions):
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        src = (DOCS / "constellation-bayes.js").read_text(encoding="utf-8")
        core = src.split("/* <cz-bayes-core> */")[1].split("/* </cz-bayes-core> */")[0]
        self.assertNotRegex(core, r"\b(?:document|window|localStorage)\b")
        script = core + """
const assert = require("node:assert/strict");
const near = (a,b) => assert(Math.abs(a-b)<1e-10, a+" != "+b);
""" + assertions
        r = subprocess.run([node, "-"], input=script, capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)

    def test_clinical_stages_odds_cost_and_guards(self):
        self.check_js("""
for (const prior of [.01,.99]) for (const positive of [true,false]) {
 const pilot={prior,benefit:8,harm:5,tests:[{sens:.9,spec:.95,positive,cost:.25,invasive:true}]};
 let s=startClinicalCase(pilot);
 assert.throws(()=>advanceClinicalCase(s,{step:stages[1],estimate:.5}));
 assert.throws(()=>advanceClinicalCase(s,{step:stages[0],estimate:1.1}));
 for(let i=0;i<6;i++){
   assert.equal(s.step,stages[i]);
   let prev=s;
   s=advanceClinicalCase(s,{step:s.step,estimate:prior,rank:0,test:0,repeat:true,decision:"test-or-abstain"});
   assert.equal(prev.history.length,i);
   assert.equal(s.done,i===5);
 }
 const postOdds=prior/(1-prior)*(positive ? 18 : .1/.95);
 near(s.probability,postOdds/(1+postOdds));
 near(s.history[4].error,Math.abs(prior-s.probability));
 near(s.cost,.5);
 assert(s.invasive && s.unnecessary && s.duplicate);
 assert.throws(()=>advanceClinicalCase(s,{step:null,estimate:0}));
}
""")


    def test_likelihood_and_ppv_prevalence(self):
        self.check_js("""
const {lrPos,lrNeg}=likelihoodRatios(.9,.95);
near(lrPos,18); near(lrNeg,.1/.95);
near(bayesUpdate(.01,lrPos),.009/(.009+.0495));
near(bayesUpdate(.12,lrPos),.108/(.108+.044));
assert(bayesUpdate(.01,lrPos)<bayesUpdate(.12,lrPos));
near(bayesUpdate(.2,Infinity),1); near(bayesUpdate(.2,0),0);
assert.equal(bayesUpdate(0,Infinity),null);
assert.equal(bayesUpdate(1,0),null);
assert.equal(likelihoodRatios(0,1).lrPos,null);
assert.throws(()=>likelihoodRatios(1.1,.5),RangeError);
assert.throws(()=>bayesUpdate(.1,-2),RangeError);
""")

    def test_entropy_and_expected_information_gain(self):
        self.check_js("""
near(entropyBits(0),0); near(entropyBits(1),0); near(entropyBits(.5),1);
near(infoGainBits(.3,.3,.3,.4,.6),0);
near(infoGainBits(.3,1,0,1,1),entropyBits(.3));
near(infoGainBits(.5,.9,.1,.9,.9),1-entropyBits(.1));
near(infoGainBits(.5,null,.5,0,1),0);
near(infoGainBits(.2,.5,1/17,.8,.8),entropyBits(.2)-.32-.68*entropyBits(1/17));
""")

    def test_sequential_results_match_joint_probabilities(self):
        self.check_js("""
const a={sens:.95,spec:.9}, b={sens:.8,spec:.97};
for (let i of [true,false]) for(let j of [true,false]) {
  const u=sequentialUpdate(.12,a,i,b,j);
  const disease=.12*(i ? .95:.05), healthy=.88*(i ? .1:.9);
  near(u.post1,disease/(disease+healthy));
  const joint=disease*(j ? .8:.2);
  near(u.post2,joint/(joint+healthy*(j ? .03:.97)));
}
assert.equal(sequentialUpdate(.1,{sens:0,spec:1},"+",b,"-").post2,null);
""")

    def test_thresholds_agree_with_expected_utility(self):
        self.check_js("""
const perfect=decisionThresholds(8,4,1);
near(perfect.tTest,1/8); near(perfect.tTreat,.75);
const lost=decisionThresholds(8,4,6,.5,.9,.9);
near(lost.tTest,1/3); near(lost.tTreat,1/3);
assert.equal(lost.zone,"treat");
for (const [se,sp,c] of [[.91,.88,.2],[.7,.7,1.5],[.5,.5,0],[1,1,0],[.99,.57,.5]]) {
  for (let i=0;i<=100;i++) {
    const p=i/100,t=decisionThresholds(8,4,c,p,se,sp);
    const u={"no-treat":0,"test-or-abstain":p*8*se-(1-p)*4*(1-sp)-c,treat:p*8-(1-p)*4};
    assert(0<=t.tTest && t.tTest<=t.tTreat && t.tTreat<=1);
    near(u[t.zone],Math.max(...Object.values(u)));
  }
}
assert.throws(()=>decisionThresholds(1,1,-1),RangeError);
""")


class BundleSize(unittest.TestCase):
    """번들 크기 상한 — 사람이 돌리는 --check 만 실패하고, 쓰는 경로(publish.py · 수집 워크플로)는 알리기만 한다."""

    def test_size_notice(self):
        self.assertEqual(C.size_notice(C.SIZE_WARN), "", "여유가 있으면 조용하다")
        self.assertIn("가깝습니다", C.size_notice(C.SIZE_WARN + 1))
        self.assertIn("넘었습니다", C.size_notice(C.SIZE_LIMIT + 1))
        self.assertLess(C.SIZE_WARN, C.SIZE_LIMIT)

    def test_write_path_does_not_stop_publishing(self):
        src = (ROOT / "pipelines" / "export_constellation_web.py").read_text(encoding="utf-8")
        main = src[src.index("def main() -> int:"):]
        check, write = main.split("    if args.check:", 1)[1].split("OUT.write_text", 1)
        self.assertIn("return 1", check.split("return 0", 1)[0], "--check 는 상한 초과를 실패로 본다")
        self.assertNotIn("return 1", check.split("return 0", 1)[1], "쓰는 경로는 크기 때문에 멈추지 않는다")
        self.assertIn("except json.JSONDecodeError", main, "깨진 옛 번들 때문에 멈추지 않는다")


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
        order = [html.index(f'src="{name}') for name in ("constellation.js", "learn-store.js", "synckey.js", "tracks-sync.js",
                                                         "constellation-3d.js", "constellation-research.js", "constellation-bayes.js", "constellation-app.js", "pwa.js")]
        self.assertEqual(order, sorted(order))
        self.assertIn(f'<script src="learn-store.js?v={ver}"></script>', html, "학습 기록(읽기 전용)은 앱과 같은 판으로 받는다")
        self.assertIn('"./learn-store.js"', sw)
        self.assertNotRegex(html, r'(?:src|href)="/', "docs 는 상대경로만 쓴다")

    def test_service_worker_knows_the_page(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        for name in ("constellation.html", *UI_FILES):
            self.assertIn(f'"./{name}"', sw)
        data_re = re.search(r"const DATA_RE = /(.+)/;", sw).group(1)
        self.assertIn(r"constellation\.js", data_re)
        self.assertNotIn('"./constellation.js"', sw, "자료 번들은 껍데기 목록이 아니라 DATA_RE(network-first)로")

    def test_shared_basket_script_order_and_version(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        version = re.search(r'const VERSION = "medkos-v(\d+)"', sw).group(1)
        for page in ("papers", "structbio", "research", "constellation"):
            html = (DOCS / (page + ".html")).read_text(encoding="utf-8")
            scripts = ["constellation-research", "research-basket", page + "-app"]
            offsets = [html.index(f'src="{s}.js?v={version}"') for s in scripts]
            self.assertEqual(offsets, sorted(offsets))

    def test_tab_on_every_page_right_after_genomics(self):
        # 2026-12-11 구조화학 탭이 유전체학 바로 뒤에 들어왔다 — 유전체학 → 구조화학 → 성좌 사슬로 본다.
        for name in NAV_PAGES:
            html = (DOCS / name).read_text(encoding="utf-8")
            self.assertRegex(html, r'genomics\.html"[^\n]*\n\s*<a href="structbio\.html"[^>]*>[^\n]*\n\s*'
                                   r'<a href="constellation\.html"[^>]*>지식 성좌</a>', name)
        self.assertIn('<a href="constellation.html" class="nav-x active"', (DOCS / "constellation.html").read_text(encoding="utf-8"))

    def test_links_into_the_constellation(self):
        self.assertIn('constellation.html#node=', (DOCS / "papers-app.js").read_text(encoding="utf-8"))
        self.assertIn("🌌 성좌에서 보기", (DOCS / "papers-app.js").read_text(encoding="utf-8"))
        self.assertIn('"reasoning"', (DOCS / "search-app.js").read_text(encoding="utf-8"))
        app = (DOCS / "constellation-app.js").read_text(encoding="utf-8")
        self.assertIn("[MedKOS 추론 마인드맵 · ", app)
        self.assertIn('SYNC.touch("constellation"', app)

    def test_wrong_map_reads_the_log_without_writing(self):
        """오답 · 복습 점등(2026-12-12): 학습 기록은 읽기만 하고, 계산은 떼어 시험할 수 있는 순수 구역에 있다."""
        app = (DOCS / "constellation-app.js").read_text(encoding="utf-8")
        core = app[app.index("/* <cz-wrong-core>"):app.index("/* </cz-wrong-core> */")]
        for fn in ("function wzSteps(", "function wzStats(", "function wzRootHeat(", "function wzWeak("):
            self.assertIn(fn, core)
        for banned in ("document", "localStorage", "window", "STORE"):
            self.assertNotRegex(core.split("*/", 1)[1], r"\b" + banned + r"\b", f"순수 구역이 {banned} 를 건드린다")
        for write in ("STORE.add(", "STORE.merge(", "STORE.markSent(", ".events().sort(", ".events().push(", ".events().splice("):
            self.assertNotIn(write, app, "성좌는 학습 기록을 고치지 않는다")
        for need in ("STORE.events()", "STORE.ready", 'data-tog="wrong"', "🔥 오답·복습 지도", "퀴즈 탭에서 기록을 동기화하면 오답 성좌가 켜집니다",
                     'index.html?concept=', 'index.html?view=shelf', "🧠 이 개념 복습/변형 풀기", "✍ 학습서 필기", "view.setMarks("):
            self.assertIn(need, app)
        eng = (DOCS / "constellation-3d.js").read_text(encoding="utf-8")
        self.assertIn("setMarks: function", eng)
        self.assertIn("mk.ring === 2", eng, "확신한 오답은 두 겹")

    def test_mind_lens_axes_and_paths_are_wired(self):
        """마인드맵 렌즈 축 · 렌즈별 물음 열둘 · 길 잇기(2026-12-12)."""
        app = (DOCS / "constellation-app.js").read_text(encoding="utf-8")
        block = app[app.index("var LENS_ASK = {"):app.index("function askText(")]
        asks = re.findall(r"^\s*([a-z_]+): \[(.*?)\]", block, re.S | re.M)
        self.assertEqual([k for k, _ in asks], ["geometry", "algebra", "topology", "graph", "prob_info", "dynamics"])
        for key, body in asks:
            self.assertEqual(body.count("{t}"), 2, f"{key}: 물음은 둘, 가운데 노드의 제목이 들어간다")
        for need in ("function lensesOf(", "MIND.axis[k] = inner.concat(far)", "freeContext(n.title, D.nodes)", "이 물음으로 가지 추가",
                     "🔗 다른 노드와 길 잇기", "Q.shortestPath(M.padj", "factOnly: ST.pathFact", "view.setPath("):
            self.assertIn(need, app)
        eng = (DOCS / "constellation-3d.js").read_text(encoding="utf-8")
        core = eng[eng.index("/* <cz3d-core>"):eng.index("/* </cz3d-core> */")]
        self.assertIn("function shortestPath(adj, start, end, opts)", core)
        self.assertIn("shortestPath: shortestPath", eng)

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
            self.assertIn("python pipelines/export_constellation_web.py --report-gaps", y)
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

    def test_structural_layout_determinism_proximity_and_cache(self):
        src = (DOCS / "constellation-layout.js").read_text(encoding="utf-8")
        core = src[src.index("/* <cz-struct-layout> */"):src.index("/* </cz-struct-layout> */")]
        self.assertNotRegex(core, r"\b(?:document|window|localStorage|Math\.random)\b")
        self._node(core + r"""
const assert = require("node:assert/strict");
const lenses = ["geometry","algebra","topology","graph","prob_info","dynamics"].map((key,i)=>
  ({key, axis:[0,1,2].map(k=>k===Math.floor(i/2)?(i%2?-1:1):0)}));
const nodes = lenses.map(l=>({id:"lens:"+l.key,kind:"lens",topic:"math",cluster:"lens"}));
for(const [id,topic,cluster,x] of [["a","heart","aa",100],["b","renal","bb",-100],
    ["c","heart","cc",2],["d","neuro","aa",3],["e","skin","ee",4],["f","lung","ff",5],
    ["g","bone","gg",6],["h","pain","hh",7],["free","spare","ss",0]])
  nodes.push({id,topic,cluster,x,y:0,z:0});
const edges = nodes.slice(6,-1).map(n=>({a:n.id,b:"lens:geometry",rel:n.id==="b"?"principle":"lens",
   kind:n.id==="b"?"hypothesis":"fact"}));
const original=JSON.stringify([nodes,edges,lenses]);
const one = structLayout(nodes,edges,lenses);
const reversed = [nodes.slice().reverse(),edges.slice().reverse(),lenses.slice().reverse()];
assert.deepEqual([...one.positions],[...structLayout(...reversed).positions]);
assert.deepEqual([...one.positions],[...structLayout(nodes,edges,lenses).positions]);
assert.equal(JSON.stringify([nodes,edges,lenses]),original);
for(const p of one.positions.values()) assert(p.every(Number.isFinite));
assert.equal(POLE,175); assert.equal(BOUND,215); assert.equal(HALO,260);
for(const l of lenses) assert.deepEqual(one.positions.get("lens:"+l.key), l.axis.map(x=>POLE*x));
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const sky = id=>{const n=nodes.find(n=>n.id===id);return [n.x,n.y,n.z]};
assert(distance(one.positions.get("a"),one.positions.get("b")) < distance(sky("a"),sky("b"))/3);
assert(Math.abs(Math.hypot(...one.positions.get("free"))-HALO)<1e-6);
const fan=Array.from({length:24},(_,i)=>({id:"fan"+i}));
const star=structLayout(fan.concat(nodes.slice(0,6)),fan.map(n=>({a:n.id,b:"lens:geometry",rel:"lens",kind:"fact"})),lenses);
const pts=fan.map(n=>star.positions.get(n.id));
assert(pts.every(p=>Math.hypot(...p)>POLE/2&&Math.hypot(...p)<=BOUND+1e-6));
assert(pts.reduce((s,p)=>s+Math.min(...pts.filter(q=>p!==q).map(q=>distance(p,q))),0)/pts.length>=12);
const pairs=Array.from({length:120},(_,i)=>({id:"pair"+i}));
const cloud=structLayout(pairs,pairs.slice(0,60).map((n,i)=>({a:n.id,b:pairs[i+60].id,rel:"sim",kind:"fact"})),lenses);
assert([...cloud.positions.values()].filter(p=>Math.hypot(...p)<POLE/4).length<24);
assert.deepEqual(nearestCross(one,"free"),[]);
const rows = nearestCross(one,"a",20);
assert.equal(nearestCross(one,"a").length,5);
assert(rows.every((r,i)=>!["a","c","d"].includes(r.id) && (!i || r.distance>=rows[i-1].distance)));
const path = rows.find(r=>r.id==="b").path;
assert(path.hyp && path.lens && path.via==="lens:geometry");
assert(!rows.find(r=>r.id==="e").path.hyp);
const cache = layoutCache(), first = cache(nodes,edges,lenses);
assert.equal(first,cache(...reversed));
assert.notEqual(first,cache(nodes,edges.slice(1),lenses));
assert.notEqual(first,cache(nodes.slice(1),edges,lenses));
assert.equal(structLayout([],[],[]).positions.size,0);
console.log("{}");
""")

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

    def test_shortest_path(self):
        """두 노드 사이의 가장 짧은 길 — 사실 연결만 탈 수도, 가설까지 탈 수도 있다."""
        src = (DOCS / "constellation-3d.js").read_text(encoding="utf-8")
        core = src[src.index("/* <cz3d-core>"):src.index("/* </cz3d-core> */")]
        out = self._node(core + r"""
function mk(pairs, n) {
  var a = [], i;
  for (i = 0; i < n; i++) a.push([]);
  pairs.forEach(function (p, k) { a[p[0]].push({ to: p[1], e: k, hyp: !!p[2] }); a[p[1]].push({ to: p[0], e: k, hyp: !!p[2] }); });
  return a;
}
// 0 —1— 2 —3 은 사실 연결(세 걸음), 0 ··4·· 3 은 가설 연결(두 걸음), 5 — 6 은 따로 떨어진 섬
var adj = mk([[0, 1], [1, 2], [2, 3], [0, 4, 1], [4, 3, 1], [5, 6]], 7);
console.log(JSON.stringify({
  fact: shortestPath(adj, 0, 3, { factOnly: true }), any: shortestPath(adj, 0, 3, {}), back: shortestPath(adj, 3, 0),
  same: shortestPath(adj, 2, 2), none: shortestPath(adj, 0, 5), bad: shortestPath(adj, 0, 99), neg: shortestPath(adj, -1, 3),
  block: shortestPath(adj, 0, 3, { block: { 4: 1 } }), blockEnd: shortestPath(adj, 0, 4, { block: { 4: 1 } }),
  factNone: shortestPath(adj, 0, 4, { factOnly: true })
}));
""")
        self.assertEqual(out["fact"], {"nodes": [0, 1, 2, 3], "edges": [0, 1, 2]})
        self.assertEqual(out["any"], {"nodes": [0, 4, 3], "edges": [3, 4]}, "가설 가지를 타면 더 짧다")
        self.assertEqual(out["back"], {"nodes": [3, 4, 0], "edges": [4, 3]})
        self.assertEqual(out["same"], {"nodes": [2], "edges": []})
        self.assertIsNone(out["none"], "이어지지 않으면 null")
        self.assertIsNone(out["bad"])
        self.assertIsNone(out["neg"])
        self.assertEqual(out["block"], {"nodes": [0, 1, 2, 3], "edges": [0, 1, 2]}, "막은 점은 거치지 않는다")
        self.assertEqual(out["blockEnd"], {"nodes": [0, 4], "edges": [3]}, "막은 점이라도 도착점이면 닿는다")
        self.assertIsNone(out["factNone"], "가설 가지로만 닿는 점은 사실 연결만으로는 못 간다")

    def test_wrong_core_and_root_heat(self):
        """오답 · 복습 지표와 기초 뿌리로 번지기 — learn.js 와 같은 규칙, 기록 배열은 건드리지 않는다."""
        src = (DOCS / "constellation-app.js").read_text(encoding="utf-8")
        core = src[src.index("/* <cz-wrong-core>"):src.index("/* </cz-wrong-core> */")]
        out = self._node(core + r"""
var ev = [
  { kind: "answer", objective: "cn.a.x.four", qid: "q4", ok: false, conf: 2, t: "2026-12-10T16:00:00Z", eid: "e6" },          // KST 로는 12-11
  { kind: "answer", objective: "cn.a.x.one", qid: "q1", ok: true, conf: 2, t: "2026-12-02T03:00:00Z", day: "2026-12-02", eid: "e2" },   // 같은 문항 — 해소가 아니다
  { kind: "answer", objective: "cn.a.x.one", qid: "q1", ok: false, conf: 3, t: "2026-12-01T03:00:00Z", day: "2026-12-01", eid: "e1" },
  { kind: "answer", objective: "cn.a.x.two", qid: "q2", ok: false, conf: 1, t: "2026-12-01T03:00:00Z", day: "2026-12-01", eid: "e3" },
  { kind: "answer", objective: "cn.a.x.two", qid: "q9", ok: true, conf: 2, t: "2026-12-03T03:00:00Z", day: "2026-12-03", eid: "e4" },   // 다음 날 이후 · 다른 문항 — 해소
  { kind: "answer", objective: "cn.a.x.three", qid: "q3", ok: true, conf: 3, t: "2026-12-01T03:00:00Z", day: "2026-12-01", eid: "e5" },
  { kind: "answer", objective: "cn.a.x.five", qid: "q5", ok: false, conf: 3, t: "2026-12-01T03:00:00Z", day: "2026-12-01", eid: "e7" },
  { kind: "answer", objective: "cn.a.x.five", qid: "q5", ok: true, mode: "variant", t: "2026-12-02T03:00:00Z", day: "2026-12-02", eid: "e8" },   // 변형으로 맞힘 — 해소
  { kind: "answer", objective: "cn.a.x.five", qid: "q6", ok: true, t: "2026-12-09T03:00:00Z", day: "2026-12-09", eid: "e9" },           // 둘째 간격도 통과 — 복습 끝
  { kind: "flag", objective: "cn.a.x.one", flag: "suspect", t: "2026-12-01T04:00:00Z" },
  { kind: "answer", qid: "q7", ok: false, t: "2026-12-01T05:00:00Z" },                                                          // 목표가 없는 풀이는 세지 않는다
  { kind: "answer", objective: "q:q8", qid: "q8", ok: false, t: "2026-12-01T05:00:00Z" }
];
var frozen = JSON.stringify(ev);
const assert = require("node:assert/strict");
const recovered = wzStats(ev, { today:"2026-12-12", qidMap:{q7:"cn.a.x.four",q1:"cn.a.x.two"},
  knownNotes:new Set(["cn.a.x.one","cn.a.x.four"]) });
assert.equal(recovered["cn.a.x.four"].wrong,2);
assert.equal(recovered["cn.a.x.one"].wrong,1);
assert.deepEqual(recovered.orphanObjectives,["cn.a.x.two","q:q8"]);
var st = wzStats(ev, { today: "2026-12-12", steps: "1,7" });
var heat = wzRootHeat(st, [["cn.a.x.one", "cn.b.r.alpha"], ["cn.a.x.four", "cn.b.r.alpha"], ["cn.a.x.two", "cn.b.r.beta"],
                           ["cn.a.x.three", "cn.b.r.alpha"], ["cn.a.x.one", "cn.b.r.alpha"], ["cn.a.x.five", "cn.b.r.gamma"], ["cn.none", "cn.b.r.alpha"]]);
var long = wzStats(ev, { today: "2026-12-12", steps: "30" });
console.log(JSON.stringify({
  st: st, heat: heat, untouched: JSON.stringify(ev) === frozen, keys: Object.keys(st).sort(),
  weak: Object.keys(st).filter(function (k) { return wzWeak(st[k]); }).sort(), longDue: long["cn.a.x.one"].dueDay + "|" + long["cn.a.x.one"].due,
  steps: [wzSteps("3,10,30"), wzSteps("x"), wzSteps(null), wzSteps("0,5"), wzSteps("1,2,3,4,5,6,7"), wzSteps([2, 9])],
  empty: wzStats([], {}), heatEmpty: wzRootHeat({}, [["cn.a", "cn.b"]]), nul: wzStats(null, null)
}));
""")
        self.assertTrue(out["untouched"], "기록 배열은 읽기만 한다(정렬은 복사본에)")
        self.assertEqual(out["keys"], ["cn.a.x.five", "cn.a.x.four", "cn.a.x.one", "cn.a.x.three", "cn.a.x.two"])
        one, two, three, four, five = (out["st"]["cn.a.x." + k] for k in ("one", "two", "three", "four", "five"))
        self.assertEqual((one["wrong"], one["confWrong"], one["answers"]), (1, 1, 2), "conf 3 으로 틀린 것 = 확신한 오답")
        self.assertTrue(one["needsReview"], "같은 문항을 다시 맞힌 것은 해소가 아니다")
        self.assertEqual((one["stage"], one["dueDay"], one["due"]), (1, "2026-12-09", True), "하루 뒤 맞힘 → 7일 뒤가 다시 풀 날")
        self.assertEqual((two["wrong"], two["confWrong"], two["needsReview"]), (1, 0, False), "다음 날 이후 다른 문항으로 맞히면 해소")
        self.assertEqual((two["dueDay"], two["due"]), ("2026-12-10", True), "해소됐어도 간격 복습은 남는다")
        self.assertEqual((three["wrong"], three["needsReview"], three["due"]), (0, False, False), "틀린 적 없는 단원은 켜지 않는다")
        self.assertEqual((four["lastWrongDay"], four["dueDay"], four["due"], four["needsReview"]), ("2026-12-11", "2026-12-12", True, True), "날짜는 KST")
        self.assertEqual((five["wrong"], five["confWrong"], five["needsReview"], five["dueDay"], five["due"], five["stage"]), (1, 1, False, "", False, 2), "간격을 다 통과하면 끝")
        self.assertEqual(out["weak"], ["cn.a.x.four", "cn.a.x.one", "cn.a.x.two"])
        self.assertEqual(out["heat"], {"cn.b.r.alpha": {"n": 2, "from": ["cn.a.x.four", "cn.a.x.one"]},
                                       "cn.b.r.beta": {"n": 1, "from": ["cn.a.x.two"]}}, "약점 단원만 뿌리로 번진다 · 같은 엣지는 한 번만")
        self.assertEqual(out["longDue"], "2026-12-31|false", "간격 설정(medkos_review_steps)을 따른다")
        self.assertEqual(out["steps"], [[3, 10, 30], [1, 7], [1, 7], [1, 7], [1, 2, 3, 4, 5, 6], [2, 9]])
        self.assertEqual((out["empty"], out["heatEmpty"], out["nul"]), ({}, {}, {}))


if __name__ == "__main__":
    unittest.main(verbosity=2)
