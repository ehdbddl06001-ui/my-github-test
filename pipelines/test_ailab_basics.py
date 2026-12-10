#!/usr/bin/env python3
"""test_ailab_basics.py — 「AI 기초 실험실」(content/ailab/basics → docs/ailab-basics.html) 계약 시험.

보는 것: 카드 계약(절 · 퀴즈 3문항 · 단계/순서) · 카드의 lab 열쇠가 위젯으로 등록돼 있는가 · 12주 실습 피드에 섞이지 않는가 ·
화면 파일에 색을 직접 적지 않았는가 · 서비스워커가 새 파일을 미리 받는가 · 진도 규칙(별 · 끝냄 · 다음 카드).
node 가 없으면(PC) 진도 규칙 실행 시험은 건너뛴다 — Actions(tests.yml)에서 돈다.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import unittest
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DOCS = ROOT / "docs"
sys.path.insert(0, str(HERE))

import export_ailab_basics_web as B  # noqa: E402
import export_ailab_web as A  # noqa: E402

UI_FILES = ("ailab-basics.css", "ailab-basics-app.js", "ailab-labs.js", "ailab-labs-2.js",
            "ailab-labs-3.js", "ailab-labs-4.js")
COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(")


class Cards(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data, cls.errs = B.build()
        cls.cards = cls.data["cards"]

    def test_no_contract_errors(self):
        self.assertEqual(self.errs, [])
        self.assertGreaterEqual(len(self.cards), 20)

    def test_sections_and_quiz(self):
        for c in self.cards:
            for k in ("title", "one", "concept", "labNote", "bridge", "check"):
                self.assertTrue(str(c[k]).strip(), f"{c['id']}: {k} 비어 있음")
            self.assertEqual(len(c["quiz"]), 3, c["id"])
            for q in c["quiz"]:
                self.assertEqual(len(q["options"]), 4, c["id"])
                self.assertEqual(len(set(q["options"])), 4, f"{c['id']}: 같은 선지가 둘")
                self.assertIn(q["answer"], (1, 2, 3, 4), c["id"])
                self.assertTrue(q["stem"].strip() and q["explain"].strip(), c["id"])

    def test_answer_position_is_not_a_giveaway(self):
        """정답 자리가 한 번호에 몰리지 않는다(화면은 선지를 섞지만 원본도 치우치지 않게)."""
        pos = Counter(q["answer"] for c in self.cards for q in c["quiz"])
        total = sum(pos.values())
        self.assertLessEqual(max(pos.values()), total * 0.45, dict(pos))

    def test_stage_order_unique_and_sorted(self):
        stages = {s["n"] for s in self.data["stages"]}
        seen = [(c["stage"], c["order"]) for c in self.cards]
        self.assertEqual(len(seen), len(set(seen)), "같은 (단계, 순서)가 둘")
        self.assertEqual(seen, sorted(seen), "번들은 단계 · 순서대로")
        self.assertTrue(all(c["stage"] in stages for c in self.cards))
        self.assertEqual({c["stage"] for c in self.cards}, stages, "빈 단계가 있다")

    def test_research_section_from_stage_6(self):
        """6단계(연구의 빈 곳) · 7단계(먼 곳에서 온 아이디어) 카드는 「연구로 잇기」 절을 반드시 가진다."""
        late = [c for c in self.cards if c["stage"] >= B.RESEARCH_FROM]
        self.assertGreaterEqual(len(late), 10)
        for c in late:
            self.assertTrue(c["research"].strip(), f"{c['id']}: 연구로 잇기 없음")
            for head in ("이미 이어진 곳", "아직 빈 곳", "연구 질문 예", "내 첫 걸음"):
                self.assertIn(head, c["research"], f"{c['id']}: 「{head}」 줄이 없다")
        for c in (c for c in self.cards if c["stage"] >= 7):
            self.assertIn("검증 안 된 추측", c["research"], f"{c['id']}: 추측은 추측이라고 적는다")

    def test_every_lab_is_registered_and_used_once(self):
        keys = B.lab_keys()
        used = Counter(c["lab"] for c in self.cards)
        self.assertEqual(sorted(k for k in used if k not in keys), [], "등록 안 된 실험")
        self.assertEqual(sorted(k for k, n in used.items() if n > 1), [], "두 카드가 같은 실험을 쓴다")
        self.assertEqual(sorted(keys - set(used)), [], "카드가 없는 실험")

    def test_model_never_marks_reviewed(self):
        self.assertTrue(all(c["confidence"] != "high" for c in self.cards))

    def test_bundle_matches_source(self):
        text = (DOCS / "ailab_basics.js").read_text(encoding="utf-8")
        bundle = json.loads(text[text.index("{"):text.rindex("}") + 1])
        self.assertEqual([c["id"] for c in bundle["cards"]], [c["id"] for c in self.cards],
                         "docs/ailab_basics.js 가 낡았다 — python pipelines/export_ailab_basics_web.py")

    def test_weekly_feed_skips_basics(self):
        """12주 실습 피드는 basics 폴더를 건너뛴다 — 주간 카드 화면에 0주차 카드 26장이 쏟아지지 않게."""
        src = Path(A.__file__).read_text(encoding="utf-8")
        self.assertIn('p.parent.name == "basics"', src)
        self.assertNotIn('"id": "ailab-basics-', (DOCS / "ailab.js").read_text(encoding="utf-8"))


class Shell(unittest.TestCase):
    def test_no_literal_colors_in_ui_files(self):
        """색은 style.css 맨 위 변수만 — 새 화면 파일에 색 값을 직접 적지 않는다(어두운 화면이 깨진다)."""
        for name in UI_FILES:
            text = (DOCS / name).read_text(encoding="utf-8")
            hits = [m.group(0) for m in COLOR.finditer(text)]
            self.assertEqual(hits, [], f"{name}: 색을 직접 적었다")

    def test_css_variables_exist(self):
        style = (DOCS / "style.css").read_text(encoding="utf-8")
        defined = set(re.findall(r"(--[a-z0-9-]+)\s*:", style))
        used = set(re.findall(r"var\((--[a-z0-9-]+)\)", (DOCS / "ailab-basics.css").read_text(encoding="utf-8")))
        self.assertEqual(sorted(used - defined), [], "style.css 에 없는 변수")

    def test_service_worker_precaches_new_shell(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        for f in ("ailab-basics.html",) + UI_FILES:
            self.assertIn(f'"./{f}"', sw, f)
        self.assertIn(r"ailab_basics\.js", sw)

    def test_page_loads_theme_first_and_scripts_in_order(self):
        html = (DOCS / "ailab-basics.html").read_text(encoding="utf-8")
        self.assertLess(html.index("theme.js"), html.index("style.css"))
        order = ["ailab_basics.js", "ailab-labs.js", "ailab-labs-2.js", "ailab-labs-3.js", "ailab-labs-4.js",
                 "ailab-basics-app.js"]
        at = [html.index(f'src="{n}') for n in order]
        self.assertEqual(at, sorted(at))
        self.assertIn('id="abRoot"', html)

    def test_research_map_and_memo_are_wired(self):
        """연구 지도 모음(#research) · 내 메모 · 틀린 문항 다시 풀기가 화면에 이어져 있다."""
        app = (DOCS / "ailab-basics-app.js").read_text(encoding="utf-8")
        for needle in ('h === "research"', 'data-go="research"', "medkos_ailab_ideas", "medkos_ailab_branches",
                       'data-retry="wrong"', "data-memo", "medkos_ailab_checks", "ab-res-grid", "data-gx-prompt",
                       "syncMeta", "backupPayload"):
            self.assertIn(needle, app, needle)
        self.assertIn("medkos_ailab_branches", (DOCS / "ailab-labs-4.js").read_text(encoding="utf-8"))
        self.assertIn("data-reset", (DOCS / "ailab-labs.js").read_text(encoding="utf-8"))
        self.assertNotIn("26장", app, "카드 수를 글자로 박아 두지 않는다")

    def test_door_and_search_links(self):
        self.assertIn('href="ailab-basics.html"', (DOCS / "ailab.html").read_text(encoding="utf-8"))
        for name in ("search-app.js", "whatsnew-app.js"):
            self.assertIn('"ailab-basics.html#"', (DOCS / name).read_text(encoding="utf-8"), name)


class Progress(unittest.TestCase):
    def test_stars_pass_and_next(self):
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        app = (DOCS / "ailab-basics-app.js").read_text(encoding="utf-8")
        a, b = app.index("/* <basics-progress>"), app.index("/* </basics-progress> */")
        script = app[a:b] + """
        var cards = [{id:"a",stage:1,quiz:[1,2,3]},{id:"b",stage:1,quiz:[1,2,3]},{id:"c",stage:2,quiz:[1,2,3]}];
        var prog = {a:{read:true,mission:true,quiz:3}, b:{read:true,quiz:1,wrong:[0,2]}};
        var s = summary(cards, prog), sh = shuffled(4, function(){ return 0.3; });
        console.log(JSON.stringify({
          stars:[starsOf(prog.a,3), starsOf(prog.b,3), starsOf(undefined,3), starsOf({quiz:2,mission:true},3)],
          pass:[passed(prog.a,3), passed(prog.b,3), passed({quiz:2},3), passed({},3), passed({quiz:0},3)],
          sum:s, sh:sh.slice().sort()
        }));
        """
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual(out["stars"], [3, 1, 0, 1])
        self.assertEqual(out["pass"], [True, False, True, False, False])
        self.assertEqual(out["sum"]["done"], 1)
        self.assertEqual(out["sum"]["next"], "b")                 # 끝내지 못한 첫 카드
        self.assertEqual(out["sum"]["stars"], 4)
        self.assertEqual(out["sum"]["stage"]["1"], {"total": 2, "done": 1})
        self.assertEqual(out["sh"], [0, 1, 2, 3])                 # 섞어도 선지는 그대로 넷
        self.assertEqual((out["sum"]["wrong"], out["sum"]["wrongAt"]), (2, "b"))   # 틀린 문항 다시 풀기의 입구


if __name__ == "__main__":
    unittest.main(verbosity=1)
