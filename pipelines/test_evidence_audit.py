"""고정 출처·학습 사건으로 감사 우선순위와 중립 표기 계약을 검증한다."""
import json
import unittest

import concepts
import export_evidence_audit as audit

CID = "cn.neph.hyperkalemia.first-step"
DAY = "2026-12-17"


def fixture():
    return dict(id=CID, title="단원", condition="조건", objective="학습 목표", version=1,
                objective_kind=next(iter(concepts.TARGETS)), review_status="unreviewed", exams=["kmle"],
                summary=["대조 [[?book]]"], checks=[{"q": "질문", "a": "정답"}],
                sources=[dict(id="book", kind="textbook", title="교재", org="테스트", year="연도",
                              checked_at=DAY, checked="서지", citation="테스트 판본", verified="citation")])


class Audit(unittest.TestCase):
    def row(self, card=None, answer=True, checks=None, notes=None):
        events = [dict(eid="e", kind="answer", qid="q", day="2026-01-01", ok=False,
                       chosenText="private", t="2026-01-01T00:00:00Z")] if answer else []
        return audit.build({CID: card or fixture()}, events, {"q": CID}, checks or {}, DAY, notes)[0]

    def test_intersection_and_privacy(self):
        row = self.row()
        self.assertEqual(row["priority_tier"], "P0_critical_54")
        self.assertNotIn("private", json.dumps(row))
        self.assertEqual(row["textbook_checked"], 0)
        for other in [self.row(answer=False), self.row(dict(fixture(), summary=["본문"])),
                      self.row(dict(fixture(), checks=[{"d": list("abc")}]))]:
            self.assertNotEqual(other["priority_tier"], audit.P0)
        old = self.row(answer=False, notes={"q": {"date": DAY}})
        self.assertTrue(old["wrong_related"])
        self.assertEqual(old["priority_tier"], "P1")

    def test_metadata_and_contract(self):
        card = fixture()
        card["_body"] = "## guideline_diff\n메모\n## verification_log\n- 확인\n## retraction_status\ncorrected"
        self.assertFalse([e for e in concepts.validate_concept(card) if "[WARN]" not in e])
        self.assertEqual(self.row(card)["verification_log"], ["확인"])
        self.assertEqual(self.row(card)["guideline_diff"], ["메모"])
        self.assertEqual(self.row(card)["retraction_status"], "corrected")
        card["retraction_status"] = "concern"
        self.assertEqual(self.row(card)["retraction_status"], "concern")
        card["retraction_status"] = "other"
        self.assertTrue(any("retraction_status" in e for e in concepts.validate_concept(card)))

    def test_source_check_scope(self):
        rec = dict(concepts=[CID], status="ok", method="reachability", fingerprint="[]")
        self.assertEqual(self.row(checks={"r": rec})["retraction_status"], "")
        rec.update(method="pubmed")
        self.assertEqual(audit.paper_status([rec]), "clean")
        rec.update(status="changed", fingerprint='["RetractionIn:ref"]')
        self.assertEqual(self.row(checks={"r": rec})["retraction_status"], "retracted")
        self.assertEqual(audit.paper_status([dict(rec, fingerprint="broken")]), "")


if __name__ == "__main__":
    unittest.main()
