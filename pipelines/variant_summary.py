"""Closed, aggregate-only bridge from measured Phase 0 result.json to the public bundle.

Run ingest_run.py --variant-summary --results result.json, then export_twin_cases_web.py.
A single snapshot contains privacy_tier=public_benchmark, measured=true, run_date
(ISO date) and rows. Each row needs gene, mechanism, auroc and pr_auc.
No source paths, raw predictions, participant records or free-text fields are published.
"""
from datetime import date
import hashlib
import json

PROBABILITIES = {"auroc", "pr_auc", "pp3_min", "bp4_max", "gnomad_af", "kova2_af", "brier_score", "ece"}


def validate_snapshot(data):
    required = {"privacy_tier", "measured", "run_date", "rows"}
    if (not isinstance(data, dict) or set(data) != required or data["measured"] is not True
            or data["privacy_tier"] != "public_benchmark" or not isinstance(data["run_date"], str)
            or not isinstance(data["rows"], list) or not 1 <= len(data["rows"]) <= 9):
        raise ValueError("공개 실측 요약 필요")
    date.fromisoformat(data["run_date"])
    seen = set()
    for row in data["rows"]:
        fields = {"gene", "mechanism", "auroc", "pr_auc"}
        if (not isinstance(row, dict) or not fields <= row.keys() or
                set(row) - fields - PROBABILITIES - {"vus_candidates"}):
            raise ValueError("AUROC와 PR-AUC를 함께 기록한 집계만 허용")
        gene, mechanism = row["gene"], row["mechanism"]
        if (gene not in ("KCNH2", "KCNQ1", "SCN5A") or mechanism not in ("gof", "lof", "unknown")
                or (gene == "SCN5A" and mechanism == "unknown") or (gene, mechanism) in seen):
            raise ValueError("표적과 기전별 분리 필요")
        seen.add((gene, mechanism))
        for key in PROBABILITIES.intersection(row):
            if type(row[key]) not in (int, float) or not 0 <= row[key] <= 1:
                raise ValueError("지표 범위 오류")
        count = row.get("vus_candidates", 0)
        if type(count) is not int or not 0 <= count <= 10**7:
            raise ValueError("VUS 후보 수 오류")
    return data


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, allow_nan=False).encode()).hexdigest()


def ingest_snapshot(source, dest):
    snapshot = validate_snapshot(json.loads(source.read_text(encoding="utf-8")))
    snapshot["sha256"] = digest(snapshot)
    dest.write_text(json.dumps(snapshot, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def load_snapshot(path):
    if path.is_symlink():
        raise ValueError("링크 불가")
    if not path.exists():
        return None
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or data.pop("sha256", None) != digest(data):
        raise ValueError("ingest_run.py 재실행 필요")
    return validate_snapshot(data)

def load_review(path):
    """Optional reviewed aggregate, never infer approvals from interactive examples."""
    if path.is_symlink():
        raise ValueError("검토 기록 링크 불가")
    if not path.exists():
        return None
    data = json.loads(path.read_text(encoding="utf-8"))
    fields = {"phase0_review", "extension_review", "korean_review", "pkpd_review", "imaging_review"}
    if (not isinstance(data, dict) or set(data)-fields-{"temporal", "privacy_tier"}
            or data.get("privacy_tier") != "public_benchmark"
            or not all(type(data.get(k, False)) is bool for k in fields)):
        raise ValueError("비공개 또는 미지원 검토 기록")
    if "temporal" in data:
        row = data["temporal"]
        metrics = {"genomic", "ecg", "combined", "ece"}
        if (not isinstance(row, dict) or set(row) != metrics | {"cutoff"} or not isinstance(row["cutoff"], str)
                or not all(type(row[k]) in (int,float) and 0 <= row[k] <= 1 for k in metrics)):
            raise ValueError("시간 분할 평가 집계 오류")
        date.fromisoformat(row["cutoff"])
    return data
