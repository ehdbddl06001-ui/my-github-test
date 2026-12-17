"""Synthetic one-compartment tests, offline Node + Python standard library."""
import json
from pathlib import Path
import subprocess
import unittest

from test_twin_schema import _valid_pkpd_twin_fixture
from twin_schema import validate_twin_case


def js(expr):
    code = "const P=require('./docs/twin-pkpd.js');console.log(JSON.stringify("+expr+"));"
    return json.loads(subprocess.check_output(["node", "-e", code], cwd=Path(__file__).resolve().parents[1],
                                              text=True, encoding="utf-8"))


class PKPD(unittest.TestCase):
    def test_contract_and_intervals(self):
        for drug in ("warfarin", "vancomycin"):
            result = js("P.simulate({drug:'"+drug+"'})")
            self.assertEqual(result["privacy_tier"], "synthetic_educational")
            self.assertIn("합성/교육용 시뮬레이션이며 실제 임상 투약 결정에 사용할 수 없음", result["warning"])
            fixture = _valid_pkpd_twin_fixture()
            fixture["simulations"] = result["simulations"]
            self.assertEqual(validate_twin_case(fixture), [])
            self.assertEqual(len(result["hours"]),len(result["simulations"]))
            for row in result["simulations"]:
                self.assertLessEqual(0, row["pi_95_low"])
                if row["sim_id"] == "vancomycin-0":
                    self.assertEqual(row["predicted_mean"],0)
                    self.assertEqual(row["pi_95_high"],0)
                else:
                    self.assertLess(row["predicted_mean"],row["pi_95_high"])

    def test_map_prospective_intervals_and_vvuq(self):
        for drug,h,value in [("warfarin",72,3.1),("vancomycin",36,18.4)]:
            a,b = js(f"""(()=>{{const a=P.simulate({{drug:'{drug}'}});
                 return [a,P.updateWithObservation(a,{{hour:{h},value:{value}}})]}})()""")
            self.assertFalse(a["vvuq"]["has_observed_update"])
            self.assertTrue(b["vvuq"]["has_observed_update"])
            i = a["hours"].index(h)
            row = a["simulations"][i]
            self.assertEqual(a["simulations"][:i+1],b["simulations"][:i+1])
            self.assertAlmostEqual(b["vvuq"]["mae"],abs(value-row["predicted_mean"]))
            self.assertEqual(b["vvuq"]["pi95_coverage"],int(row["pi_95_low"]<=value<=row["pi_95_high"]))
            for pre,post in zip(a["simulations"][i+1:],b["simulations"][i+1:]):
                self.assertLess(post["pi_95_high"]-post["pi_95_low"],pre["pi_95_high"]-pre["pi_95_low"])
                self.assertGreater(post["predicted_mean"],pre["predicted_mean"])
            fixture = _valid_pkpd_twin_fixture()
            fixture.update({k:b[k] for k in ("phenopacket_timeline","vvuq","simulations")})
            self.assertEqual(validate_twin_case(fixture), [])
            fixture["vvuq"]["has_observed_update"] = False
            self.assertTrue(validate_twin_case(fixture))

    def test_low_trough_band_and_parameter_grid(self):
        # The absolute-error model used to clip the prior at zero (35 kg, eGFR 150,
        # interval 24 h), masking contraction after a high synthetic observation.
        result = js("""(()=>{
          let states=0, points=0;
          for(const drug of ['vancomycin','warfarin'])
          for(const weight of [35,70,160]) for(const egfr of [10,90,150])
          for(const interval of [8,12,24]) for(const age of [18,60,95])
          for(const cyp2c9 of ['normal','reduced','poor']){
            const a=P.simulate({weight,egfr,interval,age,cyp2c9,drug,interaction:true,vkorc1:'sensitive'});
            const hour=drug==='warfarin'?72:interval;
            const b=P.updateWithObservation(a,{hour,value:drug==='warfarin'?3.1:18.4});
            for(let i=0;i<a.hours.length;i++){
              const x=a.simulations[i],y=b.simulations[i];
              const width=r=>r.pi_95_high-r.pi_95_low;
              if(!(0<=y.pi_95_low && y.pi_95_low<=y.predicted_mean &&
                   y.predicted_mean<=y.pi_95_high && Number.isFinite(y.pi_95_high))) throw Error('bounds');
              if(a.hours[i]<=hour ? JSON.stringify(x)!==JSON.stringify(y) : !(width(y)<width(x)))
                throw Error('history or predictive width');
              points++;
            }
            states++;
          }
          return [states,points];
        })()""")
        self.assertEqual(result,[486,26244])

    def test_sequential_and_invalid(self):
        self.assertEqual(js("""(()=>{const a=P.updateWithObservation(P.simulate(),{hour:24,value:2});
          const b=P.updateWithObservation(a,{hour:48,value:3});
          let count=0;
          for(const hour of [0,24,36,2400])try{P.updateWithObservation(a,{hour,value:2})}catch(e){count++}
          return [a.observations.length,b.observations.length,count]})()"""),[1,2,4])

    def test_cyp_and_sensitivity(self):
        values = js("""[{}, {weight:55}, {age:70}, {cyp2c9:'poor'}, {vkorc1:'sensitive'},
                     {interaction:true}].map(x=>P.simulate(x).simulations[3].predicted_mean)""")
        self.assertTrue(all(v > values[0] for v in values[1:]))

    def test_trough_precedes_next_pulse(self):
        a,b = js("[90,45].map(egfr=>P.simulate({drug:'vancomycin',egfr,interval:12}))")
        self.assertEqual(a["troughHours"],list(range(12,97,12)))
        y = [s["predicted_mean"] for s in a["simulations"]]
        self.assertLess(y[12],min(y[11],y[13],b["simulations"][12]["predicted_mean"]))
        self.assertAlmostEqual(y[12],20*2**(-12/8))
        self.assertTrue(js("(()=>{try{P.simulate({egfr:NaN})}catch(e){return e instanceof RangeError}})()"))


if __name__ == "__main__":
    unittest.main()
