"""사람 검토·원본 일치·오답 메타데이터 고정 픽스처."""
import copy
import json
import shutil
import subprocess
import unittest

import concepts
import quiz_workpack as work
from test_evidence_audit import fixture, CID


class Workpack(unittest.TestCase):
    def setUp(self):
        self.cards = {CID: dict(fixture(), hash="unchanged", _body="단원 본문")}
        self.pack = work.scaffold(self.cards, [{"id": CID, "priority_tier": work.audit.P0}])
        self.check = self.pack["entries"][0]["checks"][0]

    def test_scaffold_and_review_gate(self):
        self.assertEqual(len(self.check["d"]), 4)
        self.assertIs(self.check["needs_human_review"], True)
        self.assertFalse(work.scaffold(self.cards, [{"id": CID, "priority_tier": "P1"}])["entries"])
        with self.assertRaisesRegex(ValueError, "needs_human_review"):
            work.validate(self.pack, self.cards)
        self.check["needs_human_review"] = False
        self.check["d"].pop()
        for i, d in enumerate(self.check["d"]):
            d["text"] = str(i)
        with self.assertRaisesRegex(ValueError, "rationale"):
            work.validate(self.pack, self.cards)
        for d in self.check["d"]:
            d["rationale"] = "검토한 이유"
        original = copy.deepcopy(self.cards)
        self.assertEqual(work.validate(self.pack, self.cards)[CID][0], self.check["d"])
        self.assertEqual(original, self.cards)
        self.check["d"][0]["text"] = self.check["a"]
        with self.assertRaises(ValueError):
            work.validate(self.pack, self.cards)
        self.pack["entries"][0]["hash"] = "stale"
        with self.assertRaisesRegex(ValueError, "변경"):
            work.validate(self.pack, self.cards)

    @unittest.skipUnless(shutil.which("node"), "node 없음")
    def test_quiz_options(self):
        js = (concepts.ROOT / "docs" / "learn.js").read_text(encoding="utf-8")
        src = js[js.index("function qzHash"):js.index("function checksHtml")]
        result = subprocess.check_output(["node", "-e", src + r"""
const CONCEPTS = {b:{checks:[{a:"B"},{a:"C"},{a:"D"}]}};
const d = {text:"x",trap_type:"similar_disease",rationale:"reason"};
const rows = [[],[d],["z","y",d]].map(ds=>{
 const options=quizOptions({id:"a",checks:[{a:"A",d:ds}]},0);
 require("node:assert/strict").equal(options.filter(o=>o.ok).length,1);
 return [options.quality,options.length,options.find(o=>o.t==="x")?.rationale || ""];
});
console.log(JSON.stringify(rows));
"""], text=True)
        self.assertEqual(json.loads(result), [["borrowed", 4, ""], ["hybrid", 4, "reason"], ["authored", 4, "reason"]])


if __name__ == "__main__":
    unittest.main()
