"""No external data. Exercise the timeline adapter and transparent risk model with Node."""
import json
from pathlib import Path
import shutil
import subprocess
import unittest


def js(expr):
    if not shutil.which("node"):
        raise unittest.SkipTest("node 없음")
    script = "const T=require('./docs/twin-timeline.js');console.log(JSON.stringify("+expr+"));"
    return json.loads(subprocess.check_output(["node","-e",script], cwd=Path(__file__).resolve().parents[1],
                                             text=True,encoding="utf-8"))


class Timeline(unittest.TestCase):
    def test_korean_frequency_is_not_a_classification(self):
        self.assertEqual(js("""[[0,.1],[.1,.1],[.2,.1],[null,.1],[0,null]].map(
          ([gnomad_af,kova2_af])=>T.frequencyFlag({gnomad_af,kova2_af}))"""),
          ["review","no_excess","no_excess","pending","pending"])

    def test_temporal_gates_require_evidence(self):
        results = js("""(()=>{
          const temporal={genomic:.2,ecg:.1,combined:.08};
          return [{},{temporal},{temporal,korean_review:true},
            {temporal:{...temporal,combined:.15},korean_review:true}].map(
              data=>T.stageGates(data).filter(g=>g.go).map(g=>g.phase))})()""")
        self.assertEqual(results,[[],[],[2],[]])

    def test_review_aggregate_boundary(self):
        from tempfile import TemporaryDirectory
        from variant_summary import load_review
        with TemporaryDirectory() as folder:
            path = Path(folder)/"review.json"
            data = dict(privacy_tier="public_benchmark",temporal=dict(cutoff="2000-01-01",
                        genomic=.1,ecg=.2,combined=.09,ece=.1),korean_review=True)
            path.write_text(json.dumps(data))
            self.assertEqual(load_review(path),data)
            for change in [dict(person="x"),dict(korean_review=1),dict(temporal={})]:
                path.write_text(json.dumps(dict(data,**change)))
                with self.assertRaises(ValueError):
                    load_review(path)

    def test_uncertainty_and_attribution(self):
        a,b,c,d = js("""(()=>{
          const coding={score:.8,ci_low:.4,ci_high:1};
          const ecg={ai_risk_score:.25,ci_low:0,ci_high:.6,qtc_ms:420};
          return [{coding,ecg},{coding,ecg,noncoding:coding},{coding,ecg:{...ecg,qtc_ms:500}},
           {coding:{...coding,ci_low:.2},ecg}].map(T.computeLateFusionRisk)})()""")
        for r in [a,b,c,d]:
            self.assertLessEqual(0,r["ci_low"])
            self.assertLess(r["ci_low"],r["score"])
            self.assertLess(r["score"],r["ci_high"])
            self.assertLessEqual(r["ci_high"],1)
            self.assertAlmostEqual(sum(x["percent"] for x in r["contributions"]),100)
        self.assertEqual(len(b["contributions"]),3)
        self.assertEqual(len(a["contributions"]),2)
        self.assertLess(a["score"],b["score"])
        self.assertLess(a["score"],c["score"])
        self.assertLess(d["ci_low"],a["ci_low"])
        self.assertEqual(a["score"],d["score"])

    def test_screen_does_not_call_it_a_probability(self):
        """가중치가 임의인 지수다 — 화면이 「위험 확률 · CI」로 적으면 안 된다(2026-12-18: 34.1 % · CI 로 보였다)."""
        app = (Path(__file__).resolve().parents[1] / "docs" / "research-app.js").read_text(encoding="utf-8")
        block = app.split("function showRisk(", 1)[1].split("function showValidation(", 1)[0]
        self.assertNotIn("확률 \"", block)
        self.assertNotRegex(block, r'"[^"]*· CI "\+pct')
        for phrase in ("발생 확률이 아닙니다", "임의로 정한 가중치", "신뢰구간이 아니라"):
            self.assertIn(phrase, block)

    def test_rejects_point_estimates(self):
        self.assertEqual(js("""[{}, {ci_low:.6,ci_high:.7},{ci_low:0,ci_high:1}].map(bounds=>{
          try {T.computeLateFusionRisk({coding:{score:.4,...bounds},ecg:{ai_risk_score:.4}})}
          catch(e){return e.name}
        })"""),["RangeError"]*3)

    def test_timepoints_and_prior(self):
        result = js("""(()=>{
          const prior=Object.freeze({variants:[]});
          const f={privacy_tier:"synthetic_educational",genomic_prior:prior,phenopacket_timeline:[
            {timestamp:"2000-01-01",ecg:{qtc_ms:420,ai_risk_score:.3,ci_low:.1,ci_high:.5}},
            {timestamp:"2000-01-02",labs:[{name:"K",value:4,unit:"mmol/L"}],
             medications:[{drug:"X",dose:"sample"}],fhir_omop_codes:["OMOP","FHIR"],
             cultures_mic:[{organism:"A",antibiotic:"B",mic:"mock MIC"}]}]};
          const t=T.timeline(f);
          return [prior===t.prior,t.events.map(r=>r.label),t.events.map(T.describe)]})()""")
        self.assertEqual(result[:2],[True,["t0","t1"]])
        for text in ["420 ms","CI 0.1–0.5","K 4","sample","mock MIC","FHIR","OMOP"]:
            self.assertIn(text,str(result[2]))

    def test_timeline_rejects_private_and_out_of_order(self):
        self.assertEqual(js("""['personal_phi','synthetic_educational'].map(privacy_tier=>{
          try{T.timeline({privacy_tier,phenopacket_timeline:privacy_tier==='personal_phi'?[]:
             [{timestamp:'2000-01-02'},{timestamp:'2000-01-01'}]})}catch(e){return e.name}
        })"""),["RangeError","RangeError"])


if __name__ == "__main__":
    unittest.main()
