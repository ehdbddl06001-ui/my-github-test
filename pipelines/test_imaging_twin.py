"""Synthetic millimetre geometry. Never open real scans or the content tree."""
import json
from pathlib import Path
import subprocess
import unittest

from test_twin_schema import _valid_phase0_fixture
from twin_schema import validate_twin_case


def js(expr):
    script = """const I=require('./docs/twin-imaging.js');
    const c={privacy_tier:"synthetic_educational",anatomical_geometry:{
      modality:"MRI",mesh_asset_ref:"atlas:heart",
      quantitative_metrics:{min_margin_mm:2,lesion_volume_ml:4*Math.PI/3000,scar_burden_pct:0}}};
    const g=I.loadGeometry(c);
    const ref={center:[0,0,0],artery:[3,4,0],conduction:[0,0,10]};
    console.log(JSON.stringify("""+expr+"));"
    return json.loads(subprocess.check_output(["node","-e",script], cwd=Path(__file__).resolve().parents[1],
                                             text=True,encoding="utf-8"))


class Imaging(unittest.TestCase):
    def test_synthetic_vt_calibration_and_bridge(self):
        from export_twin_cases_web import verify_showcase
        c = _valid_phase0_fixture()
        c["genomic_prior"]["variants"][0]["gene"] = "SCN5A"
        c.update(privacy_tier="synthetic_educational",anatomical_geometry=dict(modality="MRI",mesh_asset_ref="atlas:heart"),
                 phenopacket_timeline=[dict(ecg=dict(rhythm=r,ai_risk_score=p))
                                       for r,p in [("동율동",.1),("심실빈맥",.7)]])
        c["vvuq"].update(ece=.1,brier_score=.05)
        verify_showcase(c)
        c["vvuq"]["ece"] = 0
        with self.assertRaises(ValueError):
            verify_showcase(c)
        links = js("""(()=>{
            const T=require('./docs/twin-timeline.js');
            const c={case_id:'twin-vt',phenopacket_timeline:[{},{}]};
            return ['atlas3d','research','structbio'].map(page=>T.twinLinks(c,'t1',page))
              .concat([T.twinLinks(c,'t2','research'),T.twinLinks(c,'t1&raw=x','atlas3d')])})()""")
        for group in links[:3]:
            self.assertEqual(len(group),2)
            self.assertTrue(all("time=t1" in link["href"] for link in group))
        self.assertEqual(links[3:],[[],[]])

    def test_metric_and_overlap(self):
        a,b = js("[2,5].map(m=>I.clearance(ref,g,m))")
        self.assertAlmostEqual(a[0]["predicted_mean"],2)
        self.assertAlmostEqual(b[1]["predicted_mean"],4)
        self.assertLess(b[0]["predicted_mean"],0)
        fixture = _valid_phase0_fixture()
        fixture.update(privacy_tier="synthetic_educational",maturity_stage="l3_mechanism_sim", simulations=b)
        self.assertEqual(validate_twin_case(fixture),[])

    def test_model_format_and_scope(self):
        self.assertEqual(js("""["CT","MRI","other"].map(modality=>I.loadGeometry({...c,
           anatomical_geometry:{...c.anatomical_geometry,modality}})?.modality||null)"""),["CT","MRI",None])
        self.assertIsNone(js("I.loadGeometry({...c,privacy_tier:'personal_phi'})"))
        self.assertIsNone(js("I.loadGeometry({...c,anatomical_geometry:{...c.anatomical_geometry,mesh_asset_ref:'remote'}})"))
        self.assertEqual(js("""[-1,21,NaN].map(v=>{try{I.clearance(ref,g,v)}catch(e){return e.name}})"""),
                         ["RangeError"]*3)

    def test_rotation_and_reference_vertices(self):
        r = js("""I.reference({id:'x',unit:'mm',scale:[2,1,1],pos:Buffer.from(
            new Int16Array([0,0,0,2,0,0,3,1,0]).buffer).toString('base64'),
            parts:[{id:'w',r:[0,2]},{id:'v',r:[2,1]}]},
            {scene:'x',part:'w',vessel:'v',rel:[.5,.5,0]})""")
        self.assertEqual(r["center"],[4,0,0])
        self.assertEqual(r["artery"],[6,1,0])
        self.assertAlmostEqual(js("I.project([3,0,0],[0,0,0],Math.PI/2)")[2],3)


if __name__ == "__main__":
    unittest.main()
