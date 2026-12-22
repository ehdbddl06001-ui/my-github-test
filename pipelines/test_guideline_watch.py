"""guideline_watch.py 시험 — 네트워크 없이 고정 예제로만 본다. 실제 문항 수 · 등록부의 판은 시험하지 않는다(내용이 바뀌면 깨지므로)."""
from __future__ import annotations

import copy
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import guideline_watch as w  # noqa: E402

G = {"id": "esc-peri", "name": "ESC 심낭염", "org": r"\bESC\b", "topic": "pericard|심낭", "not": "ACC",
     "latest": {"year": 2025, "pmid": "1", "checked_at": "2026-12-22"}, "query": "q", "title": r"\d{4} ESC Guidelines"}


def ids(text, reg=G):
    return [(g["id"], y) for g, y, _ in w.outdated(text, [reg])]


class Outdated(unittest.TestCase):
    def test_old_edition_is_flagged(self):
        self.assertEqual(ids("- **출처**: Adler Y et al. 2015 ESC Guidelines for pericardial diseases. Eur Heart J 2015;36:2921"), [("esc-peri", 2015)])
        self.assertEqual(ids("- **출처**: KMLE 2026 / 2015 ESC 심낭질환 지침."), [("esc-peri", 2015)])      # KMLE 2026 은 판의 해가 아니다

    def test_current_edition_or_both_is_silent(self):
        self.assertEqual(ids("- 2025 ESC Guidelines for the management of myocarditis and pericarditis"), [])
        self.assertEqual(ids("- 2015 ESC Guidelines for pericardial diseases\n- 2025 ESC Guidelines for pericarditis"), [])

    def test_doi_and_pages_are_not_years(self):
        self.assertEqual(w.years("Eur Heart J 2015;36:2021 doi:10.1093/eurheartj/ehv2024"), [2015])

    def test_topic_and_year_must_be_near_the_society(self):
        far = "2015년 심낭염 연구에서 " + "가" * 400 + " ESC 는 다른 이야기를 한다 " + "나" * 400 + " 심낭 2014"
        self.assertEqual(ids("- **해설**: " + far), [])
        self.assertEqual(ids("- 2015 ACC and ESC 심낭 문서"), [])                                           # not

    def test_reviewed_holds_only_for_that_edition(self):
        g = copy.deepcopy(G) | {"reviewed": [{"ids": ["kmle-1"], "year": 2025, "note": "정답 영향 없음"}]}
        self.assertTrue(w.reviewed(g, "kmle-1"))
        self.assertFalse(w.reviewed(g, "kmle-2"))
        g["latest"]["year"] = 2028
        self.assertFalse(w.reviewed(g, "kmle-1"))

    def test_scan_reads_questions_and_notes(self):
        with tempfile.TemporaryDirectory() as d:
            for folder in ("kmle/2026", "concepts/cardiology"):
                p = Path(d) / "content" / folder
                p.mkdir(parents=True)
                (p / f"{folder[:2]}.md").write_text("- 2015 ESC Guidelines for pericardial diseases\n", encoding="utf-8")
            self.assertEqual([h[0] for h in w.scan([G], Path(d))["esc-peri"]], ["km", "co"])


class Detect(unittest.TestCase):
    def getter(self, recs, fail=False):
        def g(url):
            if fail:
                raise TimeoutError
            if "esearch" in url:
                return {"esearchresult": {"idlist": list(recs)}}
            return {"result": {k: {"title": t, "pubdate": d, "source": "Eur Heart J"} for k, (t, d) in recs.items()}}
        return g

    def test_only_a_newer_edition_counts(self):
        found, failed = w.detect([G], self.getter({
            "1": ("2025 ESC Guidelines for pericarditis.", "2025 Oct"),                          # 등록된 판
            "2": ("The 'ten commandments' for the 2028 ESC Guidelines for pericarditis.", "2028 Jun"),   # 딸린 글
            "3": ("2025 ESC Guidelines for pericarditis: pocket version.", "2026 Jan"),          # 제목의 해가 같다
            "4": ("2029 ESC Guidelines for pericarditis.", "2029 Aug 30")}))
        self.assertEqual([c["pmid"] for c in found["esc-peri"]], ["4"])
        self.assertEqual(failed, [])

    def test_failure_is_reported_not_hidden(self):
        found, failed = w.detect([G], self.getter({}, fail=True))
        self.assertEqual((found, failed), ({}, ["esc-peri: TimeoutError"]))
        self.assertIn("확인하지 못한 갈래", w.markdown([G], {"esc-peri": []}, found, failed))

    def test_news_only_for_candidates_not_seen_before(self):
        c = {"pmid": "4", "title": "2029 ESC Guidelines", "date": "2029 Aug", "journal": "x"}
        none, one = (w.markdown([G], {"esc-peri": [("km", 2015, "s")]}, f, []) for f in ({}, {"esc-peri": [c]}))
        self.assertIn("pubmed.ncbi.nlm.nih.gov/4/", w.news(none, one))
        self.assertEqual(w.news(one, one), "")
        self.assertEqual(w.news(one, none), "")
        self.assertIn("`km`(2015)", one)


class Registry(unittest.TestCase):
    def test_registry_is_well_formed(self):
        self.assertEqual(w.check(w.load()), [])

    def test_check_catches_unverified_edition(self):
        bad = copy.deepcopy(G)
        bad["latest"] = {"year": 2025, "checked_at": "2026-12-22"}
        self.assertTrue(any("pmid 나 url" in e for e in w.check([bad])))


if __name__ == "__main__":
    unittest.main()
