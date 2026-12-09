#!/usr/bin/env python3
"""test_genomics.py — 「유전체학」 창(content/genomics → docs/genomics.html) 계약 시험.

보는 것: 장 · 열린 문제 스레드 계약(절 · 차례 머리말 · 문헌 번호) · 교과서 장 지도(4부 18장)가 빠짐없이 있는가 ·
장과 스레드가 서로 가리키는가 · 글이 쓰는 실험 위젯을 화면이 실제로 올리는가 · 색을 직접 적지 않았는가 ·
서비스워커 · 내비 · 검색 연결 · 「Claude 에게 보낼 글」 규칙.
node 가 없으면(PC) 규칙 실행 시험은 건너뛴다 — Actions(tests.yml)에서 돈다.
"""
from __future__ import annotations

import json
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

import export_ailab_basics_web as B  # noqa: E402
import export_genomics_web as G  # noqa: E402

UI_FILES = ("genomics.css", "genomics-app.js")
VIS_FILES = tuple(sorted(p.name for p in DOCS.glob("genomics-figs*.js"))) + ("genomics-3d.js",)   # 그림 · 돌려 보는 모형
COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(")


class Content(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data, cls.errs = G.build()
        cls.ch, cls.pr = cls.data["chapters"], cls.data["problems"]

    def test_no_contract_errors(self):
        self.assertEqual(self.errs, [])

    def test_chapter_map_follows_the_book(self):
        """장 지도는 교과서 목차(4부 18장) 그대로 — 뼈대라도 장이 빠지지 않는다."""
        self.assertEqual([c["chapter"] for c in self.ch], list(range(1, 19)))
        self.assertEqual([p["n"] for p in self.data["parts"]], [1, 2, 3, 4])
        for c in self.ch:
            self.assertEqual((c["part"], c["en"]), G.CHAPTERS[c["chapter"]], c["id"])
        self.assertGreaterEqual(sum(1 for c in self.ch if c["status"] == "full"), 2)

    def test_full_chapters_are_deep_not_summaries(self):
        for c in (x for x in self.ch if x["status"] == "full"):
            self.assertGreaterEqual(len(c["deep"]), 4000, c["id"])
            self.assertGreaterEqual(len(c["ask"]), 5, c["id"])
            self.assertGreaterEqual(c["minutes"], 15, c["id"])
            self.assertTrue(c["refs"].strip() and c["bridge"].strip(), c["id"])

    def test_threads_have_both_voices_ready(self):
        """스레드마다 Claude 가 던진 질문이 있고, 문헌은 번호(PMID · DOI · arXiv)가 붙은 것만."""
        self.assertGreaterEqual(len(self.pr), 4)
        for p in self.pr:
            self.assertTrue(any(t["who"] == "Claude" and "?" in t["md"] for t in p["thread"]), p["id"])
            self.assertGreaterEqual(p["nrefs"], 3, p["id"])
            for k in ("question", "known", "unknown", "experiment"):
                self.assertTrue(p[k].strip(), f"{p['id']}: {k}")
            cited = {int(n) for n in re.findall(r"\[(\d+)\]", p["known"] + p["unknown"])}
            self.assertTrue(cited, f"{p['id']}: 알려진 것에 [n] 인용이 없다")
            self.assertLessEqual(max(cited), p["nrefs"], f"{p['id']}: 문헌 목록에 없는 번호를 인용했다")

    def test_chapters_and_threads_point_at_each_other(self):
        for p in self.pr:
            self.assertTrue(p["chapters"], p["id"])
            for cid in p["chapters"]:
                ch = next(c for c in self.ch if c["id"] == cid)
                self.assertIn(p["id"], ch["problems"], f"{cid} → {p['id']}")

    def test_model_never_marks_reviewed(self):
        for it in self.ch + self.pr:
            self.assertEqual(it["confidence"], "medium", it["id"])
        for f in (ROOT / "content" / "genomics").rglob("*.md"):
            self.assertNotIn("review_status: reviewed", f.read_text(encoding="utf-8"), f.name)

    def test_page_mounts_every_lab_the_content_uses(self):
        html = (DOCS / "genomics.html").read_text(encoding="utf-8")
        loaded: set[str] = set()
        for name in re.findall(r'<script src="(ailab-labs[^"?]*\.js|genomics-labs[^"?]*\.js)', html):
            loaded |= set(re.findall(r'\bLAB\(\s*"([a-z0-9_-]+)"', (DOCS / name).read_text(encoding="utf-8")))
        app = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        for it in self.ch + self.pr:
            for k in it["labs"]:
                self.assertIn(k, loaded, f"{it['id']}: genomics.html 이 「{k}」 위젯 파일을 올리지 않는다")
                self.assertRegex(app, rf"\b{k}: \"", f"실험 이름표(LAB_NAME)에 {k} 가 없다")

    def test_three_minute_cards_lead_here(self):
        """3분 카드(AI 기초 실험실)의 deep 이 실제 글을 가리키고, 앱의 LAB_CARD 짝이 카드의 lab 과 맞는다."""
        cards, errs = B.build()
        self.assertEqual(errs, [])
        ids = {x["id"] for x in self.ch + self.pr}
        deep = {c["id"]: c["deep"] for c in cards["cards"] if c.get("deep")}
        self.assertGreaterEqual(len(deep), 4)
        for cid, gid in deep.items():
            self.assertIn(gid, ids, cid)
        app = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        lab_of = {c["id"]: c["lab"] for c in cards["cards"]}
        for key, cid in re.findall(r'(\w+): "(ailab-basics-\d+)"', app):
            self.assertEqual(lab_of.get(cid), key, cid)

    def test_bundle_matches_source(self):
        text = (DOCS / "genomics.js").read_text(encoding="utf-8")
        bundle = json.loads(text[text.index("{"):text.rindex("}") + 1])
        bundle.pop("generated"); fresh = dict(self.data); fresh.pop("generated")
        self.assertEqual(bundle, fresh, "docs/genomics.js 가 낡았다 — export_genomics_web.py 를 다시 돌린다")


class Shell(unittest.TestCase):
    def test_no_literal_colors_in_ui_files(self):
        for name in UI_FILES:
            hits = [m.group(0) for m in COLOR.finditer((DOCS / name).read_text(encoding="utf-8"))]
            self.assertEqual(hits, [], f"{name}: 색을 직접 적었다")

    def test_css_variables_exist(self):
        style = (DOCS / "style.css").read_text(encoding="utf-8")
        defined = set(re.findall(r"(--[a-z0-9-]+)\s*:", style))
        used = set(re.findall(r"var\((--[a-z0-9-]+)[,)]", (DOCS / "genomics.css").read_text(encoding="utf-8")))
        self.assertEqual(sorted(used - defined), [], "style.css 에 없는 변수")

    def test_service_worker_and_version(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        for f in ("genomics.html",) + UI_FILES:
            self.assertIn(f'"./{f}"', sw, f)
        self.assertIn(r"genomics\.js", sw)
        ver = re.search(r'VERSION = "medkos-v(\d+)"', sw).group(1)
        html = (DOCS / "genomics.html").read_text(encoding="utf-8")
        for f in ("theme.js", "style.css", "genomics.css", "genomics-app.js", "ailab-labs.js"):
            self.assertIn(f'{f}?v={ver}"', html, f)
        self.assertLess(html.index("theme.js"), html.index("style.css"))
        order = [html.index(f'src="{n}') for n in ("genomics.js", "ailab-labs.js", "ailab-labs-4.js", "genomics-app.js")]
        self.assertEqual(order, sorted(order))
        self.assertIn('id="gxRoot"', html)

    def test_tab_sits_next_to_the_3d_atlas_on_every_page(self):
        for f in sorted(DOCS.glob("*.html")):
            html = f.read_text(encoding="utf-8")
            if '<nav class="nav">' not in html:
                continue
            self.assertRegex(html, r'atlas3d\.html"[^\n]*\n\s*<a href="genomics\.html"', f.name)

    def test_search_and_whatsnew_open_the_window(self):
        for name in ("search-app.js", "whatsnew-app.js"):
            self.assertIn('"genomics.html#"', (DOCS / name).read_text(encoding="utf-8"), name)
        self.assertIn('genomics: "유전체학"', (DOCS / "whatsnew-app.js").read_text(encoding="utf-8"))
        self.assertIn(".wn-genomics{", (DOCS / "style.css").read_text(encoding="utf-8"))
        self.assertIn("export_genomics_web.py", (HERE / "publish.py").read_text(encoding="utf-8"))

    def test_thread_stays_in_the_repo_not_in_the_browser(self):
        """스레드는 저장소 파일에서 자란다 — 앱은 보낼 글을 만들 뿐, 스킬 문서가 받는 쪽 규칙을 갖는다."""
        app = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        for needle in ("medkos_genomics", "data-copy", "data-draft", ".claude/skills/genomics/SKILL.md"):
            self.assertIn(needle, app, needle)
        skill = (ROOT / ".claude" / "skills" / "genomics" / "SKILL.md").read_text(encoding="utf-8")
        for needle in ("### 나 ·", "### Claude ·", "export_genomics_web.py", "PMID"):
            self.assertIn(needle, skill, needle)


class Visual(unittest.TestCase):
    """읽기만 하는 창이 되지 않게(2026-12-09 사용자 피드백) — 그림 · 모형 · 영상 · 필기용 종이."""

    def test_drawings_use_theme_classes_only(self):
        for name in VIS_FILES:
            src = (DOCS / name).read_text(encoding="utf-8")
            self.assertEqual([m.group(0) for m in COLOR.finditer(src)], [], f"{name}: 색을 직접 적었다")
            self.assertNotIn('style="', src, f"{name}: style 속성 대신 클래스를 쓴다")
            self.assertEqual(src[:src.index("(function () {")].count("*/"), 1, f"{name}: 머리말 주석이 중간에 닫힌다")
            node = shutil.which("node")
            if node:
                r = subprocess.run([node, "--check", str(DOCS / name)], capture_output=True, text=True, encoding="utf-8")
                self.assertEqual(r.returncode, 0, f"{name}: {r.stderr}")

    def test_every_drawing_file_is_loaded_and_cached(self):
        html = (DOCS / "genomics.html").read_text(encoding="utf-8")
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        ver = re.search(r'VERSION = "medkos-v(\d+)"', sw).group(1)
        for name in VIS_FILES:
            self.assertIn(f'src="{name}?v={ver}"', html, name)
            self.assertIn(f'"./{name}"', sw, f"sw.js SHELL 에 {name}")
            self.assertLess(html.index(f'src="{name}'), html.index('src="genomics-app.js'), f"{name} 은 화면 코드보다 먼저")
        for name in VIS_FILES[:-1]:
            if name != "genomics-figs.js":
                self.assertLess(html.index('src="genomics-figs.js'), html.index(f'src="{name}'), "그림 엔진이 먼저")

    def test_figure_keys_are_unique_and_every_figure_is_used(self):
        keys = []
        for name in VIS_FILES[:-1]:
            keys += re.findall(r'\bFIG\(\s*"([a-z0-9-]+)"', (DOCS / name).read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(keys), 30)
        self.assertEqual(sorted(k for k in set(keys) if keys.count(k) > 1), [], "같은 열쇠의 그림이 둘")
        used = set()
        for p in (ROOT / "content" / "genomics").rglob("*.md"):
            used |= set(re.findall(r"^::fig\s+([a-z0-9-]+)", p.read_text(encoding="utf-8"), re.M))
        self.assertEqual(sorted(set(keys) - used), [], "어느 글에도 안 쓰인 그림")
        self.assertEqual(sorted(used - set(keys)), [], "없는 그림을 가리킨다")

    def test_text_only_writing_is_rejected(self):
        figs, models = {"a-fig"}, {"a-model"}
        self.assertEqual(G.directive_errors("::fig a-fig\n\n::3d a-model\n\n::lab x\n\n::video dQw4w9WgXcQ | 제목 | 채널\n", ["x"], figs, models), [])
        bad = G.directive_errors("::fig none\n::3d none\n::lab y\n::video short | t | c\n::what x\n```\n::fig in-code\n```\n", ["x"], figs, models)
        self.assertEqual(len(bad), 5, bad)
        self.assertTrue(G.visual_errors("full", "### 가\n글\n\n### 나\n> **요점**: 뜻\n글\n", ""))          # 요점 없는 소절 · 그림 없음
        self.assertEqual(G.visual_errors("full", "### 가\n> **요점**: 뜻\n::fig a\n::fig b\n::3d c\n", ""), [])
        self.assertEqual(G.visual_errors("outline", "", ""), [])
        self.assertTrue(G.visual_errors("problem", "", "### 가\n글만\n"))
        for c in G.build()[0]["chapters"]:
            if c["status"] == "full":
                self.assertGreaterEqual(len(re.findall(r"^::(fig|3d)\s", c["deep"], re.M)), 3, c["id"])

    def test_video_is_fetched_only_after_a_tap(self):
        app = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        self.assertEqual(app.count("<iframe"), 1, "영상 틀은 누른 뒤에만 만든다")
        self.assertIn("youtube-nocookie.com/embed/", app)
        self.assertIn("data-play", app)
        self.assertLess(app.index("if (t.dataset.play)"), app.index("<iframe"))

    def test_page_hands_the_ink_engine_a_paper(self):
        app = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        for s in ("window.GENOMICS_APP = { paper: paper", 'data-ink="', '"gx:render"', 'data-bk="', "PAPER = true", "finally { PAPER = false; }"):
            self.assertIn(s, app, s)
        self.assertIn("function mdSections(", app)
        self.assertIn("data-skim", app)           # 요점 · 그림만 보기
        for s in ("renderGlossary", "gx-cite-pop", "data-code-copy", "data-zoom-fig", "syncMeta", "gxBackupPayload"):
            self.assertIn(s, app, s)
        self.assertIn("data-reset-view", (DOCS / "genomics-3d.js").read_text(encoding="utf-8"))

    def test_supercoil_model_obeys_linking_number(self):
        """초나선 모형은 그림이 아니라 계산이다 — 평평한 원은 뒤틀림 0, 8자는 음의 뒤틀림, 연결수가 정수면 띠가 한 바퀴 돌아 제자리로 닫힌다."""
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        script = "var window = {};\n" + (DOCS / "genomics-3d.js").read_text(encoding="utf-8") + """
        var M = window.GENOMICS_3D._math, N = 240, out = [];
        function d(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
        [0, 0.8, 1].forEach(function (w) {
          var pts = M.loopCurve(w, N), wr = M.writhe(pts), n = M.ribbonNormals(pts, -1 - wr);
          out.push([wr, d(n[0], n[N - 1])]);
        });
        console.log(JSON.stringify({ out: out, keys: Object.keys(window.GENOMICS_3D.reg) }));
        """
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        res = json.loads(r.stdout)
        self.assertLess(abs(res["out"][0][0]), 0.02)
        self.assertTrue(-0.95 < res["out"][2][0] < -0.5, res["out"])
        for wr, close in res["out"]:
            self.assertGreater(close, 0.97, "띠가 닫히지 않는다 — 연결수 = 꼬임 + 뒤틀림 이 깨졌다")
        self.assertEqual(sorted(res["keys"]), ["double-helix", "nucleosome", "supercoil", "trefoil"])


class Rules(unittest.TestCase):
    def test_app_file_parses(self):
        """머리말 주석 안의 `*` + `/` 한 쌍이 주석을 닫아 파일 전체가 죽은 적이 있다(2026-12-09)."""
        app = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        head = app[:app.index("(function () {")]
        self.assertEqual(head.count("*/"), 1, "머리말 주석이 중간에 닫힌다")
        node = shutil.which("node")
        if node:
            r = subprocess.run([node, "--check", str(DOCS / "genomics-app.js")], capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(r.returncode, 0, r.stderr)

    def test_prompt_turn_and_links(self):
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        app = (DOCS / "genomics-app.js").read_text(encoding="utf-8")
        a, b = app.index("/* <genomics-rules>"), app.index("/* </genomics-rules> */")
        script = app[a:b] + """
        var p = {id:"genomics-p09", title:"T", thread:[{who:"Claude", date:"2026-12-09", md:"q?"}]};
        var p2 = {id:"genomics-p08", title:"U", thread:[{who:"Claude", date:"2026-12-09", md:"q?"},{who:"나", date:"2026-12-10", md:"a"}]};
        var chs = [{id:"a", status:"full", ask:[1,2,3]}, {id:"b", status:"outline", ask:[]}, {id:"c", status:"full", ask:[]}];
        console.log(JSON.stringify({
          st:[threadState(p, " "), threadState(p2, "글"), threadState({thread:[]})],
          sum: mapSummary(chs, {a:{read:"2026-12-09"}}),
          ask: askCount(chs[0], {ask:{0:"y", 2:"n"}}),
          link:[refLink("A. B. 2020. PMID 12345678"), refLink("X. arXiv:2101.01234"), refLink("Z. arXiv:cond-mat/0106359"), refLink("Y. doi:10.1038/s41586-023-05896-x."), refLink("no id")],
          t1: promptFor("thread", p, "내 생각", "2026-12-10"),
          t2: promptFor("thread", p, "", "2026-12-10"),
          c1: promptFor("chapter", {id:"genomics-ch07", chapter:7, title:"핵", en:"E", status:"outline"}, "", "2026-12-10"),
          c2: promptFor("chapter", {id:"genomics-ch04", chapter:4, title:"읽기", en:"E", status:"full"}, "왜?", "2026-12-10"),
          n: promptFor("new", null, "새 물음", "2026-12-10")
        }));
        """
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual([[s["turns"], s["mine"], s["draft"]] for s in out["st"]], [[1, True, False], [2, False, True], [0, True, False]])
        self.assertEqual(out["sum"], {"total": 3, "full": 2, "read": 1, "next": "c"})
        self.assertEqual(out["ask"], {"total": 3, "yes": 1, "no": 1})
        self.assertEqual(out["link"], ["https://pubmed.ncbi.nlm.nih.gov/12345678/", "https://arxiv.org/abs/2101.01234", "https://arxiv.org/abs/cond-mat/0106359",
                                       "https://doi.org/10.1038/s41586-023-05896-x", ""])
        self.assertIn("content/genomics/problems/genomics-p09.md", out["t1"])
        self.assertIn("### 나 · 2026-12-10", out["t1"])
        self.assertIn("내 생각", out["t1"])
        self.assertNotIn("### 나 ·", out["t2"])
        self.assertIn("status: full", out["c1"])
        self.assertIn("왜?", out["c2"])
        self.assertIn("새 물음", out["n"])
        for k in ("t1", "t2", "c1", "c2", "n"):
            self.assertIn(".claude/skills/genomics/SKILL.md", out[k], k)


if __name__ == "__main__":
    unittest.main(verbosity=1)
