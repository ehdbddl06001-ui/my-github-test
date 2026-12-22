#!/usr/bin/env python3
"""test_research.py — 「도전! 논문 준비」(content/ailab/paper-prep → docs/research.html) 계약 시험."""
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

import export_research_web as R  # noqa: E402

UI_FILES = ("research.css", "research-app.js")
COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(")


class Content(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data, cls.errs = R.build()
        cls.tracks = cls.data["tracks"]

    def test_no_contract_errors(self):
        self.assertEqual(self.errs, [])
        self.assertEqual(len(self.tracks), 4)
        self.assertEqual(sum(1 for t in self.tracks if t["priority"] == "main"), 1)

    def test_bundle_matches_source(self):
        text = (DOCS / "research.js").read_text(encoding="utf-8")
        bundle = json.loads(text[text.index("{"):text.rindex("}") + 1])
        bundle.pop("generated")
        fresh = dict(self.data)
        fresh.pop("generated")
        self.assertEqual(bundle, fresh, "docs/research.js 가 낡았다 — python pipelines/export_research_web.py")

    def test_ailab_weekly_feed_excludes_paper_prep(self):
        ailab_js = (DOCS / "ailab.js").read_text(encoding="utf-8")
        self.assertNotIn('"id": "paper-prep-', ailab_js)


class ShellAndWiring(unittest.TestCase):
    def test_no_literal_colors_and_css_vars_exist(self):
        for name in UI_FILES:
            hits = [m.group(0) for m in COLOR.finditer((DOCS / name).read_text(encoding="utf-8"))]
            self.assertEqual(hits, [], f"{name}: 색을 직접 적었다")
        style = (DOCS / "style.css").read_text(encoding="utf-8")
        defined = set(re.findall(r"(--[a-z0-9-]+)\s*:", style))
        used = set(re.findall(r"var\((--[a-z0-9-]+)[,)]", (DOCS / "research.css").read_text(encoding="utf-8")))
        self.assertEqual(sorted(used - defined), [], "style.css 에 없는 변수")

    def test_service_worker_and_html_wiring(self):
        sw = (DOCS / "sw.js").read_text(encoding="utf-8")
        for f in ("research.html", "research.css", "research-app.js"):
            self.assertIn(f'"./{f}"', sw, f)
        self.assertIn(r"research\.js", sw)
        html = (DOCS / "research.html").read_text(encoding="utf-8")
        self.assertLess(html.index("theme.js"), html.index("style.css"))
        self.assertLess(html.index("style.css"), html.index("research.css"))
        self.assertIn('id="rsRoot"', html)
        for p in sorted(DOCS.glob("*.html")):
            txt = p.read_text(encoding="utf-8")
            if '<nav class="nav">' not in txt:
                continue
            self.assertIn('href="research.html"', txt, p.name)

    def test_cross_page_links_and_skill_contract(self):
        self.assertIn("medkos_research", (DOCS / "app.js").read_text(encoding="utf-8"))
        self.assertIn("도전! 논문 준비", (DOCS / "app.js").read_text(encoding="utf-8"))
        papers = (DOCS / "papers-app.js").read_text(encoding="utf-8")
        for needle in ("data-to-research", "medkos_research", "paper-prep-01"):
            self.assertIn(needle, papers, needle)
        for name in ("search-app.js", "whatsnew-app.js"):
            self.assertIn('"research.html#"', (DOCS / name).read_text(encoding="utf-8"), name)
        self.assertIn("export_research_web.py", (HERE / "publish.py").read_text(encoding="utf-8"))
        skill = (ROOT / ".claude" / "skills" / "paper-prep" / "SKILL.md").read_text(encoding="utf-8")
        for needle in ("### 나 ·", "### Claude ·", "ehdbddl06001-ui/ecg-lab", "export_research_web.py"):
            self.assertIn(needle, skill, needle)


class EvidenceComparison(unittest.TestCase):
    def test_comparison_cues(self):
        js = (DOCS / "constellation-research.js").read_text(encoding="utf-8")
        subprocess.run(["node","-"],input=js+"""
const a=require("assert").strict,R=MEDKOS_CZ_RESEARCH;
const rows=[{kind:"paper",id:"p",populationCue:"population",outcomeCue:"result",limitationsCue:"limit",
  followUpCue:"follow up",endpointCue:"endpoint",statCue:"stat",pmid:"fixture"}];
const md=R.comparisonTableMd(rows);
a(md.includes("population | follow up | endpoint | result | limit"));
a(md.includes("stat | PMID fixture")); a(!md.includes("undefined"));
""",text=True,encoding="utf-8",check=True)


class GapStorage(unittest.TestCase):
    def test_one_anchor_question(self):
        js = (DOCS / "research-basket.js").read_text(encoding="utf-8")
        subprocess.run(["node","-e","const MEDKOS_CZ_RESEARCH={},localStorage={getItem:k=>localStorage[k]||null,setItem:(k,v)=>localStorage[k]=v};"+js+"""
const a=require("assert").strict;
const p={id:"p",title:"paper"},gap=MEDKOS_READING.followupGap(p," next? ");
a.equal(gap.verification_status,"needs_fulltext_review");
a.equal(MEDKOS_READING.followupGap(p,""),null);
a(MEDKOS_GAPS.save(gap));
a(MEDKOS_GAPS.save(MEDKOS_READING.followupGap(p,"next?")));
a.equal(Object.keys(MEDKOS_GAPS.read()).length,1);
a(!MEDKOS_GAPS.save({...gap,kind:"research_gap"}));
"""],check=True)

    @unittest.skipUnless(shutil.which("node"), "node 없음")
    def test_merge_archive_and_corruption(self):
        src = (DOCS / "research-basket.js").read_text(encoding="utf-8")
        subprocess.run(["node", "-e", "const MEDKOS_CZ_RESEARCH={};\n" + src + r"""
const a = require("node:assert/strict"), g = MEDKOS_GAPS;
let raw = null;
const localStorage = {getItem:()=>raw, setItem:(key,s)=>{a.equal(key,"medkos_research_gaps");raw=s;}};
const p = {gapId:"gap-ab",status:"detected",userNote:"",gap_priority_score:10,relatedNotes:[],
           anchors:[{id:"a",title:"paper A"},{id:"b",title:"paper B"}],disconnectReasons:["test"]};
const refs = {genomicsIds:["chapter"]}, by = new Map([["chapter",{kind:"genomics"}]]);
a(g.save(p,{userNote:"memo",status:"active_research",molecularLinks:refs}));
a.equal(g.molecularUrl("genomicsIds","chapter",by),"genomics.html#chapter");
a.equal(g.molecularUrl("genomicsIds","unknown",by),"");
for(const k of ["pdbIds","uniprotIds","reactomePathways"]) a.equal(g.molecularUrl(k,"../unsafe",by),"");
a.match(g.molecularUrl("pdbIds","1ABC",by),/^https:\/\/www\.rcsb\.org\//);
a.match(g.molecularUrl("uniprotIds","P12345",by),/^https:\/\/www\.uniprot\.org\//);
a.match(g.molecularUrl("reactomePathways","R-HSA-123",by),/^https:\/\/reactome\.org\//);
const fresh = {...p,userNote:"",status:"detected",gap_priority_score:20};
a(g.save(fresh));
const saved = g.merge([{...fresh,userNote:""}, {...fresh,gapId:"gap-cd",gap_priority_score:55}],g.read());
a.equal(saved[1].gap_priority_score,20);
a.equal(saved[1].userNote,"memo");
a.equal(saved[1].status,"active_research");
a.deepEqual(saved[1].molecularLinks,refs);
a.equal(g.merge([],g.read())[0].archived,true);
a(!g.save(p,{status:"unknown"}));
for (const s of ["", "{", "[]", "null", '{"a":{}}']) {
 raw=s; a(!g.save(p)); a.equal(raw,s);
}
"""], check=True)


class PureRules(unittest.TestCase):
    def test_idea_overlap(self):
        js = (DOCS / "research-app.js").read_text(encoding="utf-8")
        core = js[js.index("/* <research-rules>"):js.index("/* </research-rules> */")]
        subprocess.run(["node","-e",core+"""
const a=require("assert").strict;
const rows=Array.from({length:8},(_,i)=>({id:String(i),title:"alpha"}));
rows[7].abstract="BETA"; rows[7].tags=["gamma"];
const result=checkIdeaOverlap("alpha beta & gamma",rows);
a.equal(result.top.length,5); a.equal(result.top[0].id,"7"); a.equal(result.risk,"높음");
for(const url of Object.values(result.links)) a(url.includes("%26"));
a.equal(checkIdeaOverlap("  ",rows).top.length,0);
"""],check=True)

    def test_calc_next_turn_and_prompt(self):
        node = shutil.which("node")
        if not node:
            self.skipTest("node 없음")
        src = (DOCS / "research-app.js").read_text(encoding="utf-8")
        a, b = src.index("/* <research-rules>"), src.index("/* </research-rules> */")
        script = src[a:b] + r"""
        const tr = {
          id: "paper-prep-01", path: "content/ailab/paper-prep/paper-prep-01.md",
          subtopic: "ECG Main", priority: "main", stage: "protocol", stageLabel: "프로토콜 설계",
          pkRotation: "순환기 PK", repoTarget: "ecg-lab", externalRepoUrl: "https://github.com/ehdbddl06001-ui/ecg-lab",
          milestones: [
            { step: 1, title: "1. 질문", items: ["a", "b"] },
            { step: 2, title: "2. 문헌", items: ["c"] }
          ],
          missions: [{ tag: "평일 15분", text: "m1" }, { tag: "주말 2시간", text: "m2" }],
          decisions: [{ title: "주력", body: "트랙1" }],
          issues: [{ title: "유도", body: "Lead I vs I+II" }],
          thread: [{ who: "Claude", date: "2026-12-09", md: "질문?" }]
        };
        const checks = { "paper-prep-01:m1:0": true, "paper-prep-01:w:1": true };
        const st = calcTrackStats(tr, checks);
        const turn1 = nextTurnWho(tr.thread);
        const turn2 = nextTurnWho([...tr.thread, { who: "나", date: "2026-12-10", md: "답" }]);
        const pWith = buildClaudePrompt(tr, "Lead I+II 선호", { p1: { id: "p1", title: "Paper 1", date: "2026-12-01", note: "good" } }, checks, "2026-12-10", true);
        const pNo = buildClaudePrompt(tr, "", { p1: { id: "p1", title: "Paper 1" } }, checks, "2026-12-10", false);
        console.log(JSON.stringify({ st, turn1, turn2, pWith, pNo }));
        """
        r = subprocess.run([node, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        out = json.loads(r.stdout)
        self.assertEqual((out["st"]["mileDone"], out["st"]["mileTotal"]), (1, 3))
        self.assertEqual((out["st"]["missDone"], out["st"]["missTotal"]), (1, 2))
        self.assertEqual(out["st"]["pct"], 40)
        self.assertEqual((out["turn1"], out["turn2"]), ("나", "Claude"))
        self.assertIn("[MedKOS 도전! 논문 준비 · paper-prep-01]", out["pWith"])
        self.assertIn("Paper 1", out["pWith"])
        self.assertNotIn("Paper 1", out["pNo"])


if __name__ == "__main__":
    unittest.main(verbosity=1)
