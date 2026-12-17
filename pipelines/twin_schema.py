"""Validate the public subset of the MedKOS twin contract using only the standard library."""
from __future__ import annotations

from datetime import datetime, timezone
import json
import math
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SCHEMA_PATH = ROOT / "schemas/twin_state.schema.json"
SCHEMA = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
ALLOWED_PRIVACY_TIERS = {"public_benchmark", "synthetic_educational"}
SENSITIVE = re.compile(
    r"(?i)@|(?:\+?82[- .]?)?01[016789][ .-]?\d{3,4}[ .-]?\d{4}|(?<!\d)\d{6}[- ]?[1-8]\d{6}(?!\d)"
    r"|https?://|[A-Za-z]:\\|(?:성명|주소|연락처|의무기록|환자번호|환자[ _-]?ID)|\b(?:full[_ -]?name|ssn|phone|address)\b"
    r"|\b(?:mrn|patient[_ -]?id|patient[_ -]?name|birth[_ -]?date|dob|medical[_ -]?record|"
    r"dicom|emr|vcf)\b|(?:환자명|차트번호|등록번호|주민번호|생년월일|전화번호)"
    r"|\.(?:vcf|bcf|dcm|dicom|nii|bam|cram|fastq|edf|nrrd|zip)(?:\W|$)|(?:file|data)[:/]|\.private|[\\/]\.\."
)


def _walk(value, schema, path, errors):
    """Keywords in twin_state.schema.json. Unknown properties fail closed at every depth."""
    kinds = schema["type"]
    kinds = kinds if isinstance(kinds, list) else [kinds]
    kind = {dict:"object", list:"array", str:"string", bool:"boolean", int:"number",
            float:"number", type(None):"null"}.get(type(value))
    if kind not in kinds or ("enum" in schema and value not in schema["enum"]) or (
            "const" in schema and value != schema["const"]):
        errors.append(f"{path}: invalid type or value")
        return
    if kind == "object":
        fields = schema["properties"]
        if schema.get("additionalProperties") is False and set(value) - set(fields):
            errors.append(f"{path}: undeclared field")
        for key in schema.get("required", []):
            if key not in value:
                errors.append(f"{path}.{key}: missing")
        if "anyOf" in schema and not any(all(value.get(k) for k in rule["required"]) for rule in schema["anyOf"]):
            errors.append(f"{path}: HGVS required")
        for key in value.keys() & fields.keys():
            _walk(value[key], fields[key], f"{path}.{key}", errors)
    elif kind == "array":
        for i, item in enumerate(value):
            _walk(item, schema["items"], f"{path}[{i}]", errors)
    elif kind == "string":
        if len(value.strip()) < schema.get("minLength", 0) or not re.search(schema.get("pattern", ""), value):
            errors.append(f"{path}: invalid string")
        if len(value) > 512 or SENSITIVE.search(value) or any(ord(ch) < 32 for ch in value):
            errors.append(f"{path}: private or unsafe content")
    elif kind == "number":
        if abs(value) > 1e100 or not math.isfinite(value):
            errors.append(f"{path}: non-finite or excessive number")


def validate_twin_case(case):
    errors = []
    _walk(case, SCHEMA, "case", errors)
    if errors:
        return sorted(errors)

    def interval(label, row, keys, probability=False):
        lo, value, hi = (row.get(k) for k in keys)
        if None in (lo, value, hi) or not lo <= value <= hi or (probability and not 0 <= lo <= hi <= 1):
            errors.append(label + ": uncertainty bounds invalid")

    def ranges(row, bounds):
        for key, cap in bounds.items():
            if row.get(key) is not None and not 0 <= row[key] <= cap:
                errors.append(key + ": outside permitted range")

    if case["privacy_tier"] not in ALLOWED_PRIVACY_TIERS:
        errors.append("privacy_tier forbidden")
    for var in case["genomic_prior"]["variants"]:
        scores = var["l1_scores"]
        interval("L1", scores, ("ci_low", "score", "ci_high"), True)
        ranges(scores, {"gnomad_af":1, "kova2_af":1, "plddt":100})
    geometry = case.get("anatomical_geometry", {})
    if geometry.get("mesh_asset_ref") not in (None, "atlas:heart"):
        errors.append("unapproved anatomical asset")
    metrics = geometry.get("quantitative_metrics", {})
    ranges(metrics, {"scar_burden_pct":100, "min_margin_mm":1e6, "lesion_volume_ml":1e6})
    if geometry.get("modality") == "none" and (metrics or geometry.get("mesh_asset_ref")):
        errors.append("geometry without modality")
    previous = None
    for event in case["phenopacket_timeline"]:
        try:
            stamp = datetime.fromisoformat(event["timestamp"].replace("Z", "+00:00"))
            stamp = stamp if stamp.tzinfo else stamp.replace(tzinfo=timezone.utc)
            if previous and stamp < previous:
                errors.append("timestamp out of order")
            previous = stamp
        except ValueError:
            errors.append("timestamp invalid")
        ecg = event.get("ecg", {})
        if ecg.get("qtc_ms") is not None and ecg["qtc_ms"] <= 0:
            errors.append("QTc invalid")
        if any(ecg.get(k) is not None for k in ("ai_risk_score", "ci_low", "ci_high")):
            interval("L2 ECG", ecg, ("ci_low", "ai_risk_score", "ci_high"), True)
    sims = case.get("simulations", [])
    if len({s["sim_id"] for s in sims}) != len(sims):
        errors.append("duplicate simulation id")
    for sim in sims:
        interval("L3 prediction interval", sim, ("pi_95_low", "predicted_mean", "pi_95_high"))
        if sim["model_type"] == "pkpd" and case["privacy_tier"] != "synthetic_educational":
            errors.append("pkpd requires synthetic_educational")
    vv = case["vvuq"]
    ranges(vv, {"brier_score":1, "ece":1, "mae":1e100, "pi95_coverage":1})
    if not vv["limitations"] or not all(s.strip() for s in vv["limitations"]):
        errors.append("VVUQ limitations required")
    if vv["has_observed_update"] and not any(t.get("labs") or any(v is not None for v in t.get("ecg", {}).values())
                                              for t in case["phenopacket_timeline"]):
        errors.append("has_observed_update requires observations")
    if case["maturity_stage"] == "l4_verified_twin":
        if not vv["has_observed_update"] or not sims or vv["mae"] is None or vv["pi95_coverage"] is None:
            errors.append("l4_verified_twin requires has_observed_update, simulations and VVUQ")
    return errors
