"""test_atlas_lesions.py — 3D 아틀라스 실제 골절·병변 뷰어, 공용 확대 판독, 학습 분석, 인앱 딥링크 회귀 시험.

    python pipelines/test_atlas_lesions.py
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "pipelines"))

import export_atlas_lesions as al  # noqa: E402
import enrich_atlas3d_structures as es  # noqa: E402
from concepts import load_concepts  # noqa: E402
from export_imaging_web import load_records as load_imaging_records  # noqa: E402

DOCS = ROOT / "docs"
PIPELINES = ROOT / "pipelines"


class CardiacAnchor(unittest.TestCase):
    def test_optional_anchor_uses_registered_parts(self):
        vessel = "trunk-of-anterior-interventricular-branch-of-left-coronary-a"
        scene = {"names": [["", "", "wall-of-ventricle"]]}
        self.assertIsNone(al.cardiac_overlay(scene))
        scene["names"].append(["", "", vessel])
        anchor = al.cardiac_overlay(scene)
        self.assertEqual(anchor["vessel"], vessel)
        self.assertEqual(anchor["scene"], "heart")


class LesionContract(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lesions = al.load_lesions_yaml()
        cls.atlas = al.load_atlas_data()
        cls.concepts, _ = load_concepts()
        cls.imaging = load_imaging_records()
        cls.imaging_by_id = {r["id"]: r for r in cls.imaging}
        cls.bundle, cls.errs = al.build_bundle(
            cls.lesions, cls.atlas, cls.concepts, cls.imaging, docs_root=DOCS,
        )

    def test_lesions_yaml_validates_with_zero_errors(self):
        errs = al.validate_lesions(
            self.lesions, self.atlas, self.concepts, self.imaging_by_id, docs_root=DOCS,
        )
        self.assertEqual(errs, [], errs)
        self.assertGreaterEqual(len(self.lesions), 40)
        areas = {x["area"] for x in self.lesions}
        self.assertGreaterEqual(len(areas), 5, areas)

    def test_enriched_regional_scenes_integrity(self):
        self.assertEqual(es.run_check(), 0)
        ab = next(s for s in self.atlas["scenes"] if s["id"] == "zanat-abdomen")
        self.assertGreaterEqual(ab["n"], 350)
        ab_ids = {n[2] for n in ab["names"] if len(n) >= 3}
        for req in (
            "posterior-medial-segment-of-liver-viii", "hepatic-veins",
            "left-renal-vein", "inferior-vena-cava-abdominal-part", "coeliac-nodes",
        ):
            self.assertIn(req, ab_ids)

    def test_bundle_has_verified_media_and_bidirectional_indices(self):
        self.assertEqual(self.errs, [])
        lesions = self.bundle["lesions"]
        n_media = sum(len(x["media"]) for x in lesions)
        self.assertGreaterEqual(n_media, 100)
        tissue_remodels = 0
        surgical_kinds = set()
        surgical_cnt = 0
        staged_cnt = 0
        bilingual_cnt = 0
        for item in lesions:
            self.assertTrue(item["media"], f"{item['id']} has no clinical media")
            for m in item["media"]:
                self.assertTrue((DOCS / m["src"]).exists(), f"missing image file: {m['src']}")
            for lbl in item.get("partLabels") or []:
                if re.search(r"[A-Za-z].*\([^)]*[가-힣]", lbl):
                    bilingual_cnt += 1
            m3d = item.get("model3d") or {}
            self.assertIn(m3d.get("type"), al.MODEL3D_TYPES, item["id"])
            self.assertTrue(m3d.get("part"), item["id"])
            if m3d.get("type") == "tissue_remodel":
                tissue_remodels += 1
            surg = item.get("surgical")
            if surg:
                surgical_cnt += 1
                self.assertIn(surg.get("kind"), al.SURGICAL_KINDS, item["id"])
                surgical_kinds.add(surg.get("kind"))
                self.assertTrue(surg.get("steps"), f"{item['id']} surgical missing steps")
            stg = item.get("staging")
            if stg:
                staged_cnt += 1
                self.assertTrue(stg.get("sites"), f"{item['id']} staging missing sites")
                self.assertTrue(stg.get("stages"), f"{item['id']} staging missing stages")
        self.assertGreaterEqual(tissue_remodels, 5)
        self.assertGreaterEqual(surgical_cnt, 15)
        self.assertGreaterEqual(staged_cnt, 6)
        self.assertGreaterEqual(bilingual_cnt, 20)
        for req_k in ("arthroplasty", "resection_wedge", "laparoscopic_clip", "stent_drain", "decompression_repair", "pin_fixation"):
            self.assertIn(req_k, surgical_kinds)
        sup = next((x for x in self.bundle["lesions"] if x["id"] == "lesion.ortho.supracondylar-humerus"), None)
        self.assertIsNotNone(sup)
        sup_bl = sup.get("blender") or {}
        sup_views = sup_bl.get("views") or []
        self.assertEqual(len(sup_views), 2, sup_views)
        for vw in sup_views:
            for bk in ("video", "poster"):
                self.assertTrue(vw.get(bk), f"supracondylar view {vw.get('id')} {bk} missing")
                self.assertTrue((DOCS / vw[bk]).is_file(), f"missing disk file: {vw[bk]}")
            self.assertGreaterEqual(len(vw.get("annotations") or []), 5, vw.get("id"))
            for ann in vw.get("annotations") or []:
                self.assertTrue(ann.get("abbr"), f"supracondylar {vw.get('id')} {ann.get('id')} abbr missing")
                self.assertTrue(ann.get("short"), f"supracondylar {vw.get('id')} {ann.get('id')} short missing")
        for cid, exp_posture in (
            ("lesion.ortho.supracondylar-humerus", "supine"),
            ("lesion.ortho.femoral-neck-fracture", "lateral"),
            ("lesion.neuro.lumbar-disc-herniation", "prone"),
        ):
            citem = next((x for x in self.bundle["lesions"] if x["id"] == cid), None)
            self.assertIsNotNone(citem, cid)
            bl = citem.get("blender")
            self.assertIsInstance(bl, dict, cid)
            self.assertFalse(bl.get("glb"), f"{cid} should not reference obsolete glb")
            self.assertEqual(bl.get("posture"), exp_posture, cid)
            for bk in ("video", "poster"):
                self.assertTrue(bl.get(bk), f"{cid} blender.{bk} missing")
                self.assertTrue((DOCS / bl[bk]).is_file(), f"missing disk file: {bl[bk]}")
            anns = bl.get("annotations") or []
            self.assertGreaterEqual(len(anns), 5, cid)
            for ann in anns:
                self.assertTrue(ann.get("track"), f"{cid} {ann.get('id')} empty track")
                self.assertTrue(ann.get("abbr"), f"{cid} {ann.get('id')} abbr missing")
                self.assertTrue(ann.get("short"), f"{cid} {ann.get('id')} short missing")
        self.assertFalse((DOCS / "assets" / "atlas3d" / "blender" / "supracondylar-crpp.glb").exists())
        self.assertTrue((DOCS / "assets" / "atlas3d" / "lib" / "vendor" / "GLTFLoader.js").is_file())
        self.assertTrue(self.bundle["byScene"])
        self.assertTrue(self.bundle["byConcept"])
        self.assertTrue(self.bundle["byQuestion"])

    def test_written_js_bundle_matches_build(self):
        raw = (DOCS / "atlas3d-lesions.js").read_text(encoding="utf-8")
        written = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])
        for k in ("categories", "lesions", "byScene", "byConcept", "byQuestion"):
            self.assertEqual(written[k], self.bundle[k], f"stale docs/atlas3d-lesions.js field: {k}")


class WiringAndAssets(unittest.TestCase):
    @unittest.skipUnless(shutil.which("node"), "node 없음")
    def test_anatomical_paths_require_all_named_same_class_parts(self):
        program = """
            global.window = {};
            require('./docs/atlas-vessels.js');
            const resolve = window.MEDKOS_VESSELS.resolve;
            const vein = id => ({id, cls:'vein', ko:id});
            const parts = [vein('coronary-sinus'), vein('great-cardiac-vein'), vein('anterior-interventricular-vein')];
            const wrong = parts.map((p,i)=>i===1?{...p,cls:'artery'}:p);
            const hidden = parts.map((p,i)=>i===1?{...p,vis:0}:p);
            console.log(JSON.stringify([
              resolve('heart',parts).map(c=>c.ids), resolve('heart',parts.slice(1)),
              resolve('heart',wrong), resolve('heart',hidden), resolve('other',parts),
              resolve('heart',[{id:'pulmonary-trunk',cls:'artery',ko:'허파동맥'},
                {id:'left-pulmonary-artery',cls:'artery',ko:'왼허파동맥'}]).map(c=>c.ids),
            ]));
        """
        result = subprocess.check_output(["node", "-e", program], cwd=ROOT, encoding="utf-8")
        self.assertEqual(json.loads(result), [
            [["anterior-interventricular-vein", "great-cardiac-vein", "coronary-sinus"]],
            [], [], [], [], [["pulmonary-trunk", "left-pulmonary-artery"]],
        ])

    def test_publish_and_sw_include_atlas_lesions_and_tools(self):
        pub = (PIPELINES / "publish.py").read_text(encoding="utf-8")
        self.assertIn('"export_atlas_lesions.py"', pub)
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        for asset in ('"./zoom.js"', '"./analytics.js"'):
            self.assertIn(asset, sw)
        m = re.search(r"const DATA_RE = /([^;]+?)/;", sw)
        self.assertTrue(m, "DATA_RE not found in sw.js")
        self.assertTrue(re.search(m.group(1), "/atlas3d-lesions.js"))

    def test_viewer3d_and_atlas_ui_contract(self):
        v3d = (DOCS / "assets" / "atlas3d" / "lib" / "viewer3d.js").read_text(encoding="utf-8")
        for sym in (
            "surfacePointFor", "setMarkers", "clearMarkers", "highlightLesion", "clearLesionHighlight",
            "buildTissueRemodel", "buildFractureSplit", "buildTumorMass", "buildDislocation",
            "buildVascularLesion", "buildSurgicalGuide", "buildStageOverlay", "buildHerniation",
            "setLesionModel", "setLesionStage", "clearLesionModel", "setLesionSeverity",
            "setLesionModelVisible", "setSurgicalGuideVisible", "stageForce", "fmtName",
            "createMedicalTextures", "setTurntable", "lesionMuscleFade",
            "setLesionPalette", "setSlicePlane", "setCameraPreset", "setSurgicalStep",
            "vividLesion", "slicePlane", "spreadPulses", "inferApproachDir",
            "loadBlenderModel", "setBlenderTime", "exitBlenderModel", "isBlenderActive",
            "setPosture", "getPosture", "setClassStyle", "resetClassStyles", "setPeriBoost", "orTableGroup",
        ):
            self.assertIn(sym, v3d)
        self.assertIn("replacedByLesion", v3d)
        self.assertIn("Annulus Fibrosus", v3d)
        acss = (DOCS / "atlas3d.css").read_text(encoding="utf-8")
        self.assertIn(':root[data-theme="dark"]', acss)
        for tok in (".hidden", ".dark-studio", ".vpresets", ".lp-legend", ".surg-stepper", ".ls-blend-badge", ".blender-bar", ".lp-mtabs", ".lp-bvid", ".lp-vwrap", ".lp-vpill", ".lp-vlegend", ".lp-vleg-item", ".vtheater", ":fullscreen", ".color-lab", ".lp-vviews", ".lp-vview-btn"):
            self.assertIn(tok, acss)
        ajs = (DOCS / "atlas3d-app.js").read_text(encoding="utf-8")
        for tok in (
            "openZoom", "revealFindings ? m :",
            "$('#lesion-panel').hidden = true;",
            'id="lp-sev"', "lp-surg-steps", "'surgical'", "'staging'",
            "fmtName", "hashchange", "data-lsite", "data-lstage", "insp-tabs",
            'id="l-play"', "data-lpins-toggle",
            "data-lpal", "data-vpreset", "data-slice-axis", "data-sstep", "data-lspread-play",
            "medkos_atlas3d_progress", "data-lstar", "data-ldone",
            "GLTFLoader.js", "data-lblender-toggle", "data-lblender-t", "data-lblender-stage", "data-lmediatab", "lp-bvid",
            "data-vposture", "data-lsurg-posture", "data-colorpreset", "data-lvlabels", "data-lvtheater", "t-periboost",
            "data-lopen-video", "data-lview-idx", "getBlenderViews", "'🎬 수술 영상'", "videoLegendHtml", "bindVideoLegendHover",
            'controlsList="nofullscreen"', "toggleVideoFullscreen", "fullscreenchange", "data-lvfs",
        ):
            self.assertIn(tok, ajs)
        self.assertNotIn("setTurntable(true)", ajs)
        zjs = (DOCS / "zoom.js").read_text(encoding="utf-8")
        self.assertIn("Z.el.hidden = true;", zjs)
        self.assertIn("PAGE_SIZE", (DOCS / "papers-app.js").read_text(encoding="utf-8"))
        self.assertIn("DAY_CAP", (DOCS / "whatsnew-app.js").read_text(encoding="utf-8"))
        for page in ("index.html", "papers.html", "whatsnew.html", "search.html", "ailab.html"):
            self.assertIn("foot-help", (DOCS / page).read_text(encoding="utf-8"), page)

    def test_learn_and_app_wire_atlas_zoom_and_analytics(self):
        learn = (DOCS / "learn.js").read_text(encoding="utf-8")
        self.assertIn("function atlasHtml(c)", learn)
        self.assertIn("selfHtml(c) + papersHtml(c) + sourcesHtml(c)", learn)

        app = (DOCS / "app.js").read_text(encoding="utf-8")
        self.assertIn("function atlasLinksHtml(q)", app)
        self.assertIn("function renderAnalytics()", app)
        # qp is only in scope inside init(); resumeQuiz / renderAnalytics must not reference qp
        resume_slice = app[app.index("function resumeQuiz()"):app.index("function openSingleQuestion(")]
        self.assertNotIn("qp.subject", resume_slice)
        an_slice = app[app.index("function renderAnalytics()"):app.index("function renderWrongbook()")]
        self.assertNotIn("qp.subject", an_slice)
        # index.html loads atlas3d-lesions.js, zoom.js, analytics.js at matching sw version
        sw_ver = re.search(r'const VERSION = "medkos-v(\d+)"', (DOCS / "sw.js").read_text(encoding="utf-8")).group(1)
        idx_html = (DOCS / "index.html").read_text(encoding="utf-8")
        self.assertIn('<script src="atlas3d-lesions.js"></script>', idx_html)
        self.assertIn(f'<script src="zoom.js?v={sw_ver}"></script>', idx_html)
        self.assertIn(f'<script src="analytics.js?v={sw_ver}"></script>', idx_html)
        self.assertIn('id="analytics"', idx_html)
        self.assertIn('id="analyticsOpenBtn"', idx_html)

    def test_search_and_whatsnew_labels_and_deeplinks(self):
        for fname in ("search-app.js", "whatsnew-app.js"):
            js = (DOCS / fname).read_text(encoding="utf-8")
            self.assertIn('concept: "정리본"', js, fname)
            for link in ("index.html?q=", "index.html?concept=", "papers.html?id=", "ailab.html#card-"):
                self.assertIn(link, js, f"{fname} missing {link}")
        sjs = (DOCS / "search-app.js").read_text(encoding="utf-8")
        self.assertIn('lesion: "3D 병변"', sjs)
        self.assertIn("atlas3d.html#lesion=", sjs)
        for token in ("scopePresets", "scopeChips", "dateFilter", "viewGrouped", "SCOPE_ORDER"):
            self.assertIn(token, sjs)
        shtml = (DOCS / "search.html").read_text(encoding="utf-8")
        for token in ('id="scopePresets"', 'id="scopeChips"', 'id="dateFilter"', 'id="viewGrouped"'):
            self.assertIn(token, shtml)


if __name__ == "__main__":
    unittest.main(verbosity=2)
