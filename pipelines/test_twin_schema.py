#!/usr/bin/env python3
"""test_twin_schema.py — MedKOS 디지털 트윈 거버넌스 규칙 및 L2 상태 스키마 고정 픽스처 검증기.

표준 라이브러리만 사용하며 라이브 content/ 폴더를 스캔하지 않는다.
"""
from __future__ import annotations

import json
from typing import Any
from twin_schema import ROOT, SCHEMA_PATH, validate_twin_case

RULES_PATH = ROOT / 'schemas' / 'digital_twin_rules.md'


def _valid_phase0_fixture() -> dict[str, Any]:
    return {
        "schema_version": "1.0",
        "case_id": "bench-kcnh2-pore-demo",
        "title": "KCNH2 pore missense benchmark case",
        "privacy_tier": "public_benchmark",
        "maturity_stage": "l1_variant_only",
        "organ_focus": "cardiac_ion_channel",
        "genomic_prior": {
            "reference_build": "GRCh38",
            "variants": [
                {
                    "gene": "KCNH2",
                    "hgvs_c": "c.1882G>A",
                    "hgvs_p": "p.Gly628Ser",
                    "consequence": "missense_variant",
                    "mechanism_class": "lof",
                    "l1_scores": {
                        "tool": "AlphaMissense",
                        "score": 0.94,
                        "ci_low": 0.89,
                        "ci_high": 0.98,
                        "clinvar_label": "Pathogenic",
                        "clingen_evidence": "PP3_strong",
                        "gnomad_af": 0.0,
                        "kova2_af": 0.0,
                        "plddt": 91.2,
                        "domain": "pore_selectivity_filter",
                    },
                }
            ],
        },
        "phenopacket_timeline": [],
        "vvuq": {
            "has_observed_update": False,
            "brier_score": None,
            "ece": None,
            "mae": None,
            "pi95_coverage": None,
            "korean_calibration_checked": True,
            "limitations": ["Public variant benchmark only; no longitudinal patient phenotype."],
        },
    }


def _valid_pkpd_twin_fixture() -> dict[str, Any]:
    return {
        "schema_version": "1.0",
        "case_id": "synth-warfarin-cyp2c9-twin",
        "title": "Synthetic Warfarin CYP2C9/VKORC1 PK/PD mini-twin",
        "privacy_tier": "synthetic_educational",
        "maturity_stage": "l4_verified_twin",
        "organ_focus": "cardiac_anticoagulation",
        "genomic_prior": {
            "reference_build": "GRCh38",
            "variants": [
                {
                    "gene": "CYP2C9",
                    "hgvs_c": "c.1075A>C",
                    "hgvs_p": "p.Ile359Leu",
                    "consequence": "missense_variant",
                    "mechanism_class": "lof",
                    "l1_scores": {
                        "tool": "PharmCAT",
                        "score": 0.85,
                        "ci_low": 0.75,
                        "ci_high": 0.92,
                        "clinvar_label": "drug_response",
                        "clingen_evidence": "PP3_moderate",
                        "gnomad_af": 0.03,
                        "kova2_af": 0.02,
                        "plddt": None,
                        "domain": "catalytic",
                    },
                }
            ],
        },
        "phenopacket_timeline": [
            {
                "timestamp": "2026-12-17T09:00:00+09:00",
                "labs": [{"name": "INR", "value": 2.4, "unit": "ratio"}],
                "medications": [{"drug": "warfarin", "dose": "2.5 mg/day"}],
            }
        ],
        "simulations": [
            {
                "sim_id": "inr-day5-map",
                "model_type": "pkpd",
                "intervention": "warfarin 2.5 mg/day",
                "predicted_mean": 2.35,
                "pi_95_low": 1.95,
                "pi_95_high": 2.80,
                "unit": "INR",
            }
        ],
        "vvuq": {
            "has_observed_update": True,
            "brier_score": 0.08,
            "ece": 0.04,
            "mae": 0.14,
            "pi95_coverage": 0.94,
            "korean_calibration_checked": True,
            "limitations": ["Synthetic educational PK/PD case; not for clinical dosing."],
        },
    }


def run_tests() -> int:
    if not RULES_PATH.exists():
        raise AssertionError(f"Missing rules document: {RULES_PATH}")
    rules_text = RULES_PATH.read_text(encoding="utf-8")
    for token in ("L0–L4", "개인정보", "VVUQ", "Go / No-Go", "내과"):
        if token not in rules_text:
            raise AssertionError(f"digital_twin_rules.md missing required section/concept: {token}")

    if not SCHEMA_PATH.exists():
        raise AssertionError(f"Missing schema file: {SCHEMA_PATH}")
    schema_obj = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    privacy_enum = schema_obj["properties"]["privacy_tier"]["enum"]
    if privacy_enum != ["public_benchmark", "synthetic_educational"]:
        raise AssertionError(f"Unexpected privacy_tier enum in schema: {privacy_enum}")

    errs_p0 = validate_twin_case(_valid_phase0_fixture())
    if errs_p0:
        raise AssertionError(f"Valid Phase 0 fixture failed: {errs_p0}")

    errs_pkpd = validate_twin_case(_valid_pkpd_twin_fixture())
    if errs_pkpd:
        raise AssertionError(f"Valid PK/PD twin fixture failed: {errs_pkpd}")

    # Invalid case 1: personal PHI must be rejected
    bad_phi = _valid_phase0_fixture()
    bad_phi["privacy_tier"] = "personal_phi"
    errs = validate_twin_case(bad_phi)
    if not any("privacy_tier" in e for e in errs):
        raise AssertionError(f"Expected privacy_tier rejection, got: {errs}")

    # Invalid case 2: missing/broken uncertainty bounds
    bad_ci = _valid_phase0_fixture()
    bad_ci["genomic_prior"]["variants"][0]["l1_scores"]["ci_low"] = 0.99
    errs = validate_twin_case(bad_ci)
    if not any("uncertainty bounds" in e for e in errs):
        raise AssertionError(f"Expected uncertainty bounds error, got: {errs}")

    # Invalid case 3: l4_verified_twin without observed update
    bad_l4 = _valid_pkpd_twin_fixture()
    bad_l4["vvuq"]["has_observed_update"] = False
    errs = validate_twin_case(bad_l4)
    if not any("has_observed_update" in e for e in errs):
        raise AssertionError(f"Expected l4_verified_twin observed-update guard, got: {errs}")

    # Invalid case 4: bad timestamp format
    bad_ts = _valid_pkpd_twin_fixture()
    bad_ts["phenopacket_timeline"][0]["timestamp"] = "12/17/2026"
    errs = validate_twin_case(bad_ts)
    if not any("timestamp" in e for e in errs):
        raise AssertionError(f"Expected timestamp validation error, got: {errs}")

    import export_twin_cases_web as export
    expected = {"cases": [_valid_phase0_fixture()]}
    export.audit_bundle(export.serialize(expected),expected)
    bad_cases = []
    for key, value in [("pi_95_high",0), ("predicted_mean",float("nan"))]:
        case = _valid_pkpd_twin_fixture()
        case["simulations"][0][key] = value
        bad_cases.append(case)
    for key, value in [("mae",None), ("pi95_coverage",-1), ("limitations",[])]:
        case = _valid_pkpd_twin_fixture()
        case["vvuq"][key] = value
        bad_cases.append(case)
    for value in ["private.dcm", "raw.vcf.gz", "patient_id", "MRN 12345", "name@example.org",
                  "연락처", "https://example.invalid"]:
        bad_cases.append(dict(_valid_phase0_fixture(),title=value))
    for geometry in [dict(mesh_asset_ref="../image"),dict(quantitative_metrics={"scar_burden_pct":101}),
                     dict(quantitative_metrics={"min_margin_mm":-1})]:
        bad_cases.append(dict(_valid_phase0_fixture(),anatomical_geometry=dict(modality="CT",**geometry)))
    case = _valid_pkpd_twin_fixture()
    case["phenopacket_timeline"] = [{"timestamp":"2000-01-01","ecg":{"rhythm":None}}]
    bad_cases.append(case)
    for bad in bad_cases:
        if not validate_twin_case(bad):
            raise AssertionError("sensitive or invalid case accepted")
    for text in [export.serialize({"cases":[bad_phi]}), export.serialize({"cases":[bad_ci]}),
                 export.serialize(expected).replace('"cases":', '"cases":[],"cases":'),
                 export.serialize(expected)+"window.extra=1;\\n"]:
        try:
            export.audit_bundle(text,expected)
        except ValueError:
            continue
        raise AssertionError("invalid generated bundle accepted")
    print(f"[ OK ] test_twin_schema (rules, contract, {6+len(bad_cases)} case checks and bundle audit)")
    return 0


def main() -> int:
    return run_tests()


if __name__ == "__main__":
    raise SystemExit(main())
