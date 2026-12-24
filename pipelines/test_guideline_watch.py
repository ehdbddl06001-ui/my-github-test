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

    def test_note_sources_are_read_as_one_citation(self):
        src = "  - id: esc\n    org: \"ESC\"\n    title: \"{t}\"\n    year: {y}\n"
        book = "  - id: harrison-22\n    org: \"McGraw Hill\"\n    title: \"Harrison 22e — pericardial disease\"\n    year: 2025\n"
        note = lambda *s: "---\nid: cn.x\nsources:\n" + "".join(s) + "---\n본문\n"
        old, new = (src.format(t="Guidelines; acute / chronic pericarditis", y=y) for y in (2015, 2025))
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "content" / "concepts"
            p.mkdir(parents=True)
            for name, text in (("old", note(old, book)), ("both", note(old, new)), ("broken", "---\nsources: [\n---\n"), ("none", "본문만")):
                (p / f"{name}.md").write_text(text, encoding="utf-8")
            self.assertEqual([h[:2] for h in w.scan([G], Path(d))["esc-peri"]], [("old", 2015)])      # 교과서의 2025 에 가려지지 않는다


class Notices(unittest.TestCase):
    XML = ("<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID>1</PMID><CommentsCorrectionsList>"
           "<CommentsCorrections RefType='ErratumIn'><RefSource>Eur Heart J 2026</RefSource><PMID>7</PMID></CommentsCorrections>"
           "<CommentsCorrections RefType='ExpressionOfConcernIn'><RefSource>Circulation 2026</RefSource><PMID>8</PMID></CommentsCorrections>"
           "<CommentsCorrections RefType='CommentIn'><RefSource>x</RefSource><PMID>9</PMID></CommentsCorrections>"
           "</CommentsCorrectionsList></MedlineCitation></PubmedArticle></PubmedArticleSet>")

    def test_concern_comes_first_and_comments_are_ignored(self):
        got, failed = w.notices([G], lambda url: self.XML)
        self.assertEqual([(n["kind"], n["pmid"]) for n in got], [("우려 표명", "8"), ("정정문", "7")])
        self.assertEqual(failed, [])
        md = w.markdown([G], {"esc-peri": []}, {}, [], got)
        self.assertIn("우려 표명", w.news(w.markdown([G], {"esc-peri": []}, {}, []), md))
        self.assertEqual(w.news(md, md), "")

    def test_seen_notices_are_silent(self):
        g = copy.deepcopy(G)
        g["latest"]["notices_seen"] = ["7", 8]
        self.assertEqual(w.notices([g], lambda url: self.XML), ([], []))

    def test_watched_document_is_checked_too(self):
        g = copy.deepcopy(G) | {"watch_pmids": ["1"]}
        g["latest"]["pmid"] = "5"
        got, failed = w.notices([g], lambda url: self.XML)
        self.assertEqual([n["pmid"] for n in got], ["8", "7"])
        self.assertEqual(failed, ["esc-peri: PubMed 기록 없음"])          # 최신 판(5)의 기록이 답에 없다

    def test_failure_and_missing_records_are_reported(self):
        def boom(url):
            raise TimeoutError
        self.assertEqual(w.notices([G], boom), ([], ["철회 · 정정 확인: TimeoutError"]))
        self.assertEqual(w.notices([G], lambda url: "<PubmedArticleSet/>"), ([], ["esc-peri: PubMed 기록 없음"]))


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
