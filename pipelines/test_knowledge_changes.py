"""선택 메타, 지문, 재복습 경계의 고정 입력."""
import subprocess
import unittest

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

    def test_review(self):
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
