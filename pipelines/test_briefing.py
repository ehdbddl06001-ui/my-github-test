"""아침 브리핑 — 네트워크와 저장소가 없는 Node 에서 고정 입력만 사용."""
import subprocess
import unittest
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / "docs"


def core(file, name):
    return (DOCS / file).read_text(encoding="utf-8").split(f"/* <{name}> */")[1].split(f"/* </{name}> */")[0]


class Briefing(unittest.TestCase):
    def test_quiz_controls_precede_briefing(self):
        html = (DOCS / "index.html").read_text(encoding="utf-8")
        briefing = html.index('id="briefing"')
        for control in ("todayStartBtn", "dueStartBtn", "startBtn", "qlist", "sessionList"):
            self.assertLess(html.index(f'id="{control}"'), briefing, control)

    def check_js(self, code):
        source = core("whatsnew-app.js", "wn-core") + core("briefing.js", "briefing-core")
        subprocess.run(["node", "-e", source + """
const a=require("assert").strict, now="2026-01-07", doc=(id,type="concept",topic="x")=>({id,topic,type,date:now,hash:id});
global.fetch=()=>{throw Error('network')};
const run=opts=>computeMorningBriefing({now,seenState:markSeen([],''),...opts});
""" + code], check=True)

    def test_weakness_and_roots(self):
        self.check_js("""
const opts={whatsnewDocs:[doc('other'),doc('basic'),doc('new','kmle')],
 learnEvents:[{kind:'answer',qid:'old',day:now,ok:false}],learnStats:{weak:{wrongs:2}},
 graph:{qidObjectives:{new:'weak',old:'weak'},edges:[{a:'weak',b:'basic',rel:'root',kind:'fact'}]}};
const {items,counts}=run(opts);
a.equal(items.at(-1).doc.id,'other'); a.equal(counts.wrong,2);
a(items[0].reasons.includes('반복 오답의 기초 기전'));
opts.graph.edges[0].kind='hypothesis';
a.equal(run(opts).counts.wrong,1);
""")

    def test_research_and_focus(self):
        self.check_js("""
const saved=doc("saved","paper","A"), opts={whatsnewDocs:[doc('p','paper'),saved,doc('r','paper','A'),doc('n','concept','B')],
 seenState:markSeen([saved],now),savedPapers:['saved'],focusPeriods:[{from:now,to:now,subject:'B'}]};
const {items,counts}=run(opts);
a.deepEqual(items.map(i=>i.doc.id),['r','n','p']); a.equal(counts.research,1);
a.equal(counts.papers,2); a.equal(counts.notes,1);
a(!/localStorage|fetch\(|XMLHttpRequest|sendBeacon/.test(String(computeMorningBriefing)));
""")


    def test_tiers(self):
        self.check_js("""
const row=doc('p','paper','AI');
const runTier=(q)=>run({whatsnewDocs:[row],...q}).items[0].tier;
a.equal(runTier({}),'general');
a.equal(runTier({audits:[{id:'p',retraction_status:'corrected'}]}),'general');
a.equal(runTier({subscriptions:['ai']}),'research_direct');
a.equal(runTier({learnStats:{p:{wrongs:1}}}),'wrong_linked');
a.equal(runTier({subscriptions:['AI'],audits:[{id:'p',retraction_status:'retracted'}],
 seenState:markSeen([row],now)}),'critical_retraction');
""")

    def test_health_window(self):
        from datetime import date
        from export_search_web import pipeline_health
        health = pipeline_health([dict(type="paper", date=f"2026-01-0{i}") for i in (1,2,8,9)], date(2026,1,8))
        self.assertEqual(health["paper"], dict(latest="2026-01-08", last7=2))
        self.assertEqual(health["kmle"]["last7"], 0)


if __name__ == "__main__":
    unittest.main()
