"""Fixed contract fixtures only. No live case or molecular data is read."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import unittest

import export_twin_cases_web as ex
import variant_summary as vs
from test_twin_schema import _valid_phase0_fixture


class Bundle(unittest.TestCase):
    def test_phase0_bridge(self):
        row = dict(gene="SCN5A", mechanism="gof", auroc=.8, pr_auc=.4, vus_candidates=0)
        data = dict(privacy_tier="public_benchmark", measured=True, run_date="2026-01-01", rows=[row])
        with TemporaryDirectory() as folder:
            src, dest = Path(folder)/"result.json", Path(folder)/"phase0.json"
            self.assertIsNone(vs.load_snapshot(dest))
            src.write_text(json.dumps(data))
            vs.ingest_snapshot(src, dest)
            self.assertEqual(vs.load_snapshot(dest), data)
            dest.write_text(dest.read_text().replace("0.8", "0.9"))
            with self.assertRaises(ValueError):
                vs.load_snapshot(dest)
        for r in [dict(row, mechanism="unknown"), dict(row, person="x"), dict(row, auroc=2),
                  {k:v for k,v in row.items() if k!="pr_auc"}]:
            with self.assertRaises(ValueError):
                vs.validate_snapshot(dict(data, rows=[r]))

    def test_public_snapshot(self):
        with TemporaryDirectory() as folder:
            d = Path(folder)
            case = _valid_phase0_fixture()
            p = d / (case["case_id"] + ".json")
            p.write_text(json.dumps(case), encoding="utf-8")
            self.assertEqual(ex.build(d)["cases"], [case])
            self.assertTrue(ex.serialize(ex.build(d)).startswith(ex.PREFIX))
            for change in ({"privacy_tier":"personal_phi"}, {"patient_name":"x"},
                           {"title":"fixture.vcf.gz"}, {"case_id":"other"}):
                p.write_text(json.dumps(dict(case, **change)), encoding="utf-8")
                with self.assertRaises(ValueError):
                    ex.build(d)

    def test_nested_phi_and_scores(self):
        for key, value in [("score",True),("score",float("inf")),("ci_low",1.1),("MRN","x")]:
            case = _valid_phase0_fixture()
            case["genomic_prior"]["variants"][0]["l1_scores"][key] = value
            self.assertTrue(ex.validate_twin_case(case))
        case = _valid_phase0_fixture()
        case["phenopacket_timeline"] = [dict(timestamp="2026-01-01",ecg=dict(ai_risk_score=.4))]
        self.assertTrue(ex.validate_twin_case(case))


if __name__ == "__main__":
    unittest.main()
