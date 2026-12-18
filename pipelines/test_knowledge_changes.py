"""선택 메타, 지문, 재복습 경계의 고정 입력."""
import json
import shutil
import subprocess
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

import export_knowledge_changes as K
from export_knowledge_changes import OUT, build, concepts, serialize


class Knowledge(unittest.TestCase):
    def test_history(self):
        self.assertEqual(concepts.parse_change_log({}), [])
        self.assertEqual(len(concepts.CHANGE_TYPES), 6)
        log = [dict(type=t, date="2026-01-02", before="A", after="B") for t in concepts.CHANGE_TYPES]
        data = {"item": dict(_body="## A\none\n## B\ntwo", change_log=log)}
        first = build(data)
        self.assertEqual(len(first["item"]["changes"]), 6)
        self.assertIn("A", first["item"]["sections"])
        data["item"]["_body"] = "## A\none\n## B\nthree"
        newer = build(data, first)
        self.assertEqual(newer["item"]["changed"], ["B"])
        self.assertEqual(serialize(newer), serialize(build(data, newer)))
        for bad in ({}, [dict(type="fake")], [dict(type="new_evidence", date="x")]):
            with self.assertRaises(ValueError):
                concepts.parse_change_log(dict(change_log=bad))

    def test_split_web_and_state(self):
        """화면 번들은 바뀐 것만, 절 지문은 따로 — 홈이 지문 137 KB 를 읽지 않게(2026-12-18)."""
        log = [dict(type="new_evidence", date="2026-01-02", before="A", after="B")]
        cards = {"quiet": dict(_body="## A\none"), "logged": dict(_body="## A\none", change_log=log),
                 "edited": dict(_body="## A\none\n## B\ntwo")}
        first = build(cards)
        self.assertEqual(sorted(K.web(first)), ["logged"], "조용한 정리본은 화면 번들에 싣지 않는다")
        cards["edited"]["_body"] = "## A\none\n## B\nthree"
        second = build(cards, first)
        self.assertEqual(K.web(second)["edited"], dict(changed=["B"], changes=[]))
        self.assertNotIn("sections", json.dumps(K.web(second)), "절 지문은 화면으로 가지 않는다")
        state = json.loads(K.serialize_state(second))
        self.assertEqual(sorted(state), ["edited", "logged", "quiet"])
        self.assertEqual(state["edited"]["changed"], ["B"])
        # 지문 파일을 다시 읽어 만든 결과가 같다(재생성 안정) · 「바뀐 절」 표시는 다음 실행에도 남는다
        again = build(cards, state)
        self.assertEqual(K.serialize_state(again), K.serialize_state(second))
        self.assertEqual(K.serialize_web(again), K.serialize_web(second))

    def test_previous_sources(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        root = Path(folder.name)
        state, out = root / "knowledge-sections.json", root / "knowledge-changes.js"
        self.assertEqual(K.load_previous(state, out), {})
        full = build({"item": dict(_body="## A\none")})
        out.write_text(serialize(full), encoding="utf-8")            # 옛 통합 번들 → 한 번 옮겨 온다
        self.assertEqual(K.load_previous(state, out)["item"]["sections"], full["item"]["sections"])
        out.write_text(K.serialize_web(full), encoding="utf-8")      # 분리된 화면 번들에는 지문이 없다
        self.assertEqual(K.load_previous(state, out), {})
        out.write_text(K.PREFIX + '{"item":{"changed":["A"],"changes":[]}};\n', encoding="utf-8")
        self.assertEqual(K.load_previous(state, out), {}, "지문 없는 기록과 견주다 죽지 않는다")
        state.write_text(K.serialize_state(full), encoding="utf-8")
        self.assertEqual(K.load_previous(state, out)["item"]["sections"], full["item"]["sections"])
        state.write_text("<<<<<<< HEAD", encoding="utf-8")           # 깨진 파일 → 처음부터
        self.assertEqual(K.load_previous(state, out), {})

    def test_home_reads_small_bundle(self):
        learn = (OUT.parent / "learn.js").read_text(encoding="utf-8")
        use = learn[learn.index("function changeRecord(cid)"):learn.index("function changeRecord(cid)") + 900]
        self.assertNotIn(".sections", use, "화면은 changed · changes 만 읽는다")

    def test_review(self):
        if not shutil.which("node"):
            self.skipTest("node 없음")
        core = (OUT.parent / "learn.js").read_text(encoding="utf-8").split("/* <knowledge-core> */")[1].split("/* </knowledge-core> */")[0]
        subprocess.run(["node", "-e", core + """
const a=require("assert").strict, change={date:"2026-01-02"};
const run=(last,major=true)=>knowledgeReview([{...change,major}],last,'2026-01-03');
a.equal(run("2026-01-01").reReviewReason,"knowledge_changed");
for(const day of ['', '2026-01-02','2026-01-03']) a.equal(run(day),null);
a.equal(run('2026-01-01',false),null);
"""], check=True)


if __name__ == "__main__":
    unittest.main()
