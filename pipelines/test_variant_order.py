"""test_variant_order.py — 변형 문제의 보기 순서 섞기(export_concepts_web.variant_order · _variant).

막는 것: 정답 자리가 한쪽으로 쏠려 「④ · ⑤ 는 잘 안 나온다」가 단서가 되는 것(2026-12-11 실측: ① 22 · ② 32 · ③ 29 · ④ 10 · ⑤ 5 %).
고정 픽스처만 쓴다 — 실제 정리본을 읽지 않는다(CLAUDE.md 「코드 시험이 실제 콘텐츠를 읽게 만들지 않는다」).
사용: python pipelines/test_variant_order.py
"""
from __future__ import annotations

import sys
import unittest
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import export_concepts_web as ex  # noqa: E402


def variant(vid: str, answer: str = "B", **over) -> dict:
    v = {"id": vid, "stem": "55세 남자가 가슴 통증으로 왔다. 다음 처치는?", "answer": answer,
         "choices": ["A. 아스피린", "B. 니트로글리세린", "C. 헤파린", "D. 모르핀", "E. 산소"],
         "explanation": "허혈 통증에는 니트로글리세린을 먼저 쓴다.", "changed": "혈압이 정상으로 바뀌었다."}
    v.update(over)
    return v


class VariantOrder(unittest.TestCase):
    def test_same_variant_same_order(self):
        a = ex._variant("cn.cardio.x.y", variant("v1"))
        b = ex._variant("cn.cardio.x.y", variant("v1"))
        self.assertEqual(a, b)

    def test_answer_follows_its_option(self):
        for i in range(60):
            for ans, text in (("A", "아스피린"), ("B", "니트로글리세린"), ("E", "산소")):
                out = ex._variant(f"cn.cardio.x.y{i}", variant("v1", answer=ans))
                self.assertEqual(sorted(out["options"]), sorted(["아스피린", "니트로글리세린", "헤파린", "모르핀", "산소"]))
                self.assertEqual(out["options"][out["answer"] - 1], text)

    def test_positions_spread_evenly(self):
        # 원고의 정답이 늘 B 여도, 보여 주는 자리는 다섯 칸에 고르게 퍼진다
        seen = Counter(ex._variant(f"cn.cardio.x.y{i}", variant("v1"))["answer"] for i in range(1000))
        self.assertEqual(set(seen), {1, 2, 3, 4, 5})
        for pos, n in seen.items():
            self.assertTrue(140 <= n <= 260, f"자리 {pos}: {n}/1000")

    def test_position_references_keep_order(self):
        keep = [
            {"explanation": "(B)는 혈압이 낮을 때 쓰지 않는다."},
            {"explanation": "정답은 4번이다."},
            {"stem": "다음 중 옳은 것은? ① 과 ② 를 비교한다."},
            {"choices": ["A. 아스피린", "B. 니트로글리세린", "C. 헤파린", "D. 모르핀", "E. 위 보기 모두"]},
            {"choices": ["A. 아스피린", "B. 니트로글리세린", "C. A와 B", "D. 모르핀", "E. 산소"]},
            {"changed": "All of the above 가 답이 되도록 바꿨다."},
        ]
        for over in keep:
            for i in range(20):
                out = ex._variant(f"cn.cardio.x.y{i}", variant("v1", **over))
                want = [c[3:].strip() for c in variant("v1", **over)["choices"]]
                self.assertEqual(out["options"], want, over)
                self.assertEqual(out["answer"], 2)

    def test_plain_letters_in_text_do_not_block(self):
        # 「vitamin B」 · 「hepatitis C」 · 「A형」 같은 글자는 자리를 가리키는 말이 아니다
        hits = 0
        for i in range(40):
            out = ex._variant(f"cn.gi.x.y{i}", variant("v1", explanation="hepatitis C 와 vitamin B12 결핍을 함께 본다. A형 간염은 아니다."))
            hits += out["options"] != ["아스피린", "니트로글리세린", "헤파린", "모르핀", "산소"]
        self.assertGreater(hits, 25)

    def test_odd_inputs(self):
        self.assertEqual(ex.variant_order("x", [], 0), [])
        self.assertEqual(ex.variant_order("x", [], 1), [0])
        out = ex._variant("cn.a.b.c", {"id": "v1", "stem": "s", "answer": "Z", "choices": ["A. 가", "B. 나"]})
        self.assertEqual(out["options"][out["answer"] - 1], "가")          # 알 수 없는 정답 글자 → 첫 보기(옛 동작 그대로)
        self.assertEqual(sorted(out["options"]), ["가", "나"])


if __name__ == "__main__":
    unittest.main(verbosity=1)
