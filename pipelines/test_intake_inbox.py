"""임시 디렉터리에 격리한 수집함. 실제 공개 콘텐츠에 접근하지 않는다."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import intake_inbox as inbox


class Intake(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)

    def test_analysis(self):
        data = inbox.normalize(dict(type="paper_url", value="https://doi.org/10.0000/FIXTURE", title="  sample  title "))
        self.assertEqual(data["doi"], "10.0000/fixture")
        rows = [dict(id="paper", doi=data["doi"]), dict(id="edition", title="Sample Title", doi="different"),
                dict(id="concept", topic="sample")]
        result = inbox.analyze(data, rows)
        self.assertEqual(result["duplicates"], ["paper"])
        self.assertEqual(result["editions"], ["edition"])
        self.assertIn("concept", result["candidates"])

    def test_protected(self):
        path = self.root / "input"
        path.write_bytes(b"PRIVATE")
        for kind in inbox.ASSETS:
            raw = dict(type=kind, value=str(path), title="PRIVATE", source="PRIVATE", doi="10.0000/fixture")
            with self.assertRaises(ValueError):
                inbox.add(raw, [], self.root)
            key = inbox.add(raw, [], self.root, True)
            saved = inbox.read(key, self.root)
            self.assertEqual((self.root / ".private/inbox" / saved["value"]).read_bytes(), b"PRIVATE")
            self.assertTrue(inbox.promote(key, False, self.root)["needs_human_review"])
            self.assertFalse((self.root / "content/inbox" / (key + ".json")).exists())
            draft = inbox.promote(key, True, self.root)
            self.assertEqual(draft, {"doi":"10.0000/fixture", "needs_human_review": True})
        for p in (self.root / "content").rglob("*.json"):
            self.assertNotIn(b"PRIVATE", p.read_bytes())
        self.assertFalse((self.root / "docs").exists())

    def test_memo_and_path(self):
        key = inbox.add(dict(type="memo", value="PRIVATE"), [], self.root)
        for case in (key, "../../bad"):
            with self.assertRaises(ValueError):
                inbox.promote(case, True, self.root)
        self.assertFalse((self.root / "content").exists())


if __name__ == "__main__":
    unittest.main()
