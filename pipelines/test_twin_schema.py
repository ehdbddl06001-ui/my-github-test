#!/usr/bin/env python3
"""test_twin_schema.py — MedKOS 디지털 트윈 거버넌스 규칙 및 L2 상태 스키마 고정 픽스처 검증기.

표준 라이브러리만 사용하며 라이브 content/ 폴더를 스캔하지 않는다.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
RULES_PATH = ROOT / "schemas" / "digital_twin_rules.md"
SCHEMA_PATH = ROOT / "schemas" / "twin_state.schema.json"

ALLOWED_PRIVACY_TIERS = {"public_benchmark", "synthetic_educational"}
ALLOWED_MATURITY_STAGES = {
    "l1_variant_only",
    "l2_multimodal_state",
    "l3_mechanism_sim",
    "l4_verified_twin",
}
ALLOWED_MECHANISMS = {"lof", "gof", "unknown"}
ALLOWED_CLINGEN = {
    "PP3_strong",
    "PP3_moderate",
    "PP3_supporting",
    "BP4_moderate",
    "BP4_supporting",
    "indeterminate",
}
ALLOWED_SIM_MODELS = {"pkpd", "cardiac_ep", "bayes_ddx", "surgical_margin"}
ISO_DATE_PREFIX = re.compile(r"^\d{4}-\d{2}-\d{2}(?:[T\s].*)?$")


def validate_twin_case(case: dict[str, Any]) -> list[str]:
    """Validate an L2 Twin State record against MedKOS Digital Twin governance invariants."""
    errors: list[str] = []
    if not isinstance(case, dict):
        return ["twin case must be a JSON object"]

    required_top = (
        "schema_version",
        "case_id",
        "privacy_tier",
        "maturity_stage",
        "organ_focus",
        "genomic_prior",
        "phenopacket_timeline",
        "vvuq",
    )
    for key in required_top:
        if key not in case:
            errors.append(f"missing required top-level key: {key}")

    if case.get("schema_version") != "1.0":
        errors.append(f"unsupported schema_version: {case.get('schema_version')!r}")

    privacy = case.get("privacy_tier")
    if privacy not in ALLOWED_PRIVACY_TIERS:
        errors.append(
            f"privacy_tier {privacy!r} is forbidden; allowed={sorted(ALLOWED_PRIVACY_TIERS)}"
        )

    stage = case.get("maturity_stage")
    if stage not in ALLOWED_MATURITY_STAGES:
        errors.append(f"invalid maturity_stage: {stage!r}")

    prior = case.get("genomic_prior")
    if not isinstance(prior, dict):
        errors.append("genomic_prior must be an object")
    else:
        if prior.get("reference_build") not in {"GRCh38", "GRCh37"}:
            errors.append(f"invalid reference_build: {prior.get('reference_build')!r}")
        variants = prior.get("variants")
        if not isinstance(variants, list):
            errors.append("genomic_prior.variants must be a list")
        else:
            for idx, var in enumerate(variants):
                if not isinstance(var, dict):
                    errors.append(f"variant[{idx}] must be an object")
                    continue
                if not var.get("gene"):
                    errors.append(f"variant[{idx}] missing gene")
                if not (var.get("hgvs_p") or var.get("hgvs_c")):
                    errors.append(f"variant[{idx}] must specify hgvs_p or hgvs_c")
                if var.get("mechanism_class") not in ALLOWED_MECHANISMS:
                    errors.append(f"variant[{idx}] invalid mechanism_class: {var.get('mechanism_class')!r}")
                l1 = var.get("l1_scores")
                if not isinstance(l1, dict):
                    errors.append(f"variant[{idx}] missing l1_scores object")
                    continue
                score = l1.get("score")
                ci_low = l1.get("ci_low")
                ci_high = l1.get("ci_high")
                if not all(isinstance(v, (int, float)) for v in (score, ci_low, ci_high)):
                    errors.append(f"variant[{idx}] l1_scores must include numeric score, ci_low, ci_high")
                elif not (ci_low <= score <= ci_high):
                    errors.append(
                        f"variant[{idx}] uncertainty bounds invalid: ci_low={ci_low} score={score} ci_high={ci_high}"
                    )
                if l1.get("clingen_evidence") not in ALLOWED_CLINGEN:
                    errors.append(f"variant[{idx}] invalid clingen_evidence: {l1.get('clingen_evidence')!r}")

    timeline = case.get("phenopacket_timeline")
    if not isinstance(timeline, list):
        errors.append("phenopacket_timeline must be a list")
    else:
        for idx, entry in enumerate(timeline):
            if not isinstance(entry, dict):
                errors.append(f"phenopacket_timeline[{idx}] must be an object")
                continue
            ts = entry.get("timestamp")
            if not isinstance(ts, str) or not ISO_DATE_PREFIX.match(ts):
                errors.append(f"phenopacket_timeline[{idx}] invalid ISO-8601 timestamp: {ts!r}")

    sims = case.get("simulations", [])
    if not isinstance(sims, list):
        errors.append("simulations must be a list")
        sims = []
    for idx, sim in enumerate(sims):
        if not isinstance(sim, dict):
            errors.append(f"simulations[{idx}] must be an object")
            continue
        if sim.get("model_type") not in ALLOWED_SIM_MODELS:
            errors.append(f"simulations[{idx}] invalid model_type: {sim.get('model_type')!r}")
        mean = sim.get("predicted_mean")
        lo = sim.get("pi_95_low")
        hi = sim.get("pi_95_high")
        if not all(isinstance(v, (int, float)) for v in (mean, lo, hi)):
            errors.append(f"simulations[{idx}] requires numeric predicted_mean, pi_95_low, pi_95_high")
        elif not (lo <= mean <= hi):
            errors.append(f"simulations[{idx}] prediction interval invalid: {lo} <= {mean} <= {hi}")

    vvuq = case.get("vvuq")
    if not isinstance(vvuq, dict):
        errors.append("vvuq must be an object")
    else:
        if not isinstance(vvuq.get("has_observed_update"), bool):
            errors.append("vvuq.has_observed_update must be boolean")
        if not isinstance(vvuq.get("korean_calibration_checked"), bool):
            errors.append("vvuq.korean_calibration_checked must be boolean")
        if not isinstance(vvuq.get("limitations"), list):
            errors.append("vvuq.limitations must be a list")

        if stage == "l4_verified_twin":
            if not vvuq.get("has_observed_update"):
                errors.append("l4_verified_twin requires vvuq.has_observed_update=True")
            if not sims:
                errors.append("l4_verified_twin requires at least one simulation with prediction intervals")

    return errors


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

    print("[ OK ] test_twin_schema (rules + JSON schema + 6 fixture assertions)")
    return 0


def main() -> int:
    return run_tests()


if __name__ == "__main__":
    raise SystemExit(main())
