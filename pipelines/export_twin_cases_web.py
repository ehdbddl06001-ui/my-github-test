"""Build the offline public twin bundle from approved case JSON, with no network calls."""
import argparse
import json
from pathlib import Path

from variant_summary import load_review, load_snapshot
from twin_schema import ROOT, validate_twin_case

SOURCE = ROOT / "content/twin/cases"
OUT = ROOT / "docs/twin-cases.js"
PREFIX = "window.MEDKOS_TWIN_CASES = "


def verify_showcase(case):
    """TWIN-VT is a synthetic rhythm classification exercise, never a causal assertion."""
    if (case["privacy_tier"] != "synthetic_educational"
            or case.get("anatomical_geometry", {}).get("modality") != "MRI"
            or case["anatomical_geometry"].get("mesh_asset_ref") != "atlas:heart"
            or not any(v["gene"] == "SCN5A" for v in case["genomic_prior"]["variants"])):
        raise ValueError("TWIN-VT 통합 사례 조건 오류")
    rows = [e.get("ecg", {}) for e in case["phenopacket_timeline"]]
    if len(rows) < 2 or any(r.get("rhythm") not in ("심실빈맥","동율동")
                            or r.get("ai_risk_score") is None for r in rows):
        raise ValueError("TWIN-VT 합성 ECG 필요")
    residuals = [r["ai_risk_score"] - int(r["rhythm"] == "심실빈맥") for r in rows]
    brier = sum(x*x for x in residuals) / len(rows)
    ece = abs(sum(residuals)/len(rows))  # one bin; descriptive, not external validation
    if any(case["vvuq"][k] != round(v,6) for k,v in [("brier_score",brier),("ece",ece)]):
        raise ValueError("합성 ECG 평가 집계 불일치")

def public_json(text):
    def unique(pairs):
        obj = dict(pairs)
        if len(obj) != len(pairs):
            raise ValueError("중복 JSON 키")
        return obj

    return json.loads(text, object_pairs_hook=unique)


def validate_record(case):
    errors = validate_twin_case(case)
    if errors:
        raise ValueError("; ".join(errors))
    if case["case_id"] == "twin-vt":
        verify_showcase(case)
    if any(s["model_type"] == "pkpd" for s in case.get("simulations", [])):
        if "합성/교육용 시뮬레이션이며 실제 임상 투약 결정에 사용할 수 없음" not in case["vvuq"]["limitations"]:
            raise ValueError("PK/PD 교육 경고 누락")


def audit_bundle(text, expected):
    if not (text.startswith(PREFIX) and text.endswith(";\n")):
        raise ValueError("트윈 번들 형식 오류")
    data = public_json(text[len(PREFIX):-2])
    if not isinstance(data, dict) or not isinstance(data.get("cases"), list) or not data["cases"]:
        raise ValueError("트윈 레코드 누락")
    for case in data["cases"]:
        validate_record(case)
    if text != serialize(expected):
        raise ValueError("twin-cases.js 재생성 필요")


def audit_source(folder):
    if folder.is_symlink() or any(p.name not in {"cases", "phase0.json", "review.json"} or p.is_symlink()
                                  for p in folder.iterdir()):
        raise ValueError("트윈 폴더에 비허용 파일 또는 링크가 있습니다.")
    for p in folder.glob("*.json"):
        public_json(p.read_text(encoding="utf-8"))

def read_cases(folder: Path):
    if folder.is_symlink() or not folder.is_dir():
        raise ValueError("케이스 폴더 필요")
    cases = []
    for file in sorted(folder.iterdir()):
        if file.is_symlink() or file.suffix != ".json" or not file.is_file() or file.stat().st_size > 128000:
            raise ValueError("케이스 폴더에는 작은 공개 JSON만 허용합니다.")
        case = public_json(file.read_text(encoding="utf-8"))
        validate_record(case)
        if case["case_id"] != file.stem:
            raise ValueError("case_id와 파일명 불일치")
        cases.append(case)
    if not cases:
        raise ValueError("케이스 누락")
    return cases


def serialize(payload):
    return PREFIX + json.dumps(payload, ensure_ascii=False, sort_keys=True, allow_nan=False,
                               separators=(",", ":")).replace("<", r"\u003c") + ";\n"


def build(folder=SOURCE):
    return {"cases": read_cases(folder), "phase0": load_snapshot(folder.parent / "phase0.json"),
            "review": load_review(folder.parent / "review.json")}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    try:
        audit_source(SOURCE.parent)
        if OUT.is_symlink():
            raise ValueError("번들 링크 불가")
        data = build()
        js = serialize(data)
        if args.check:
            audit_bundle(OUT.read_text(encoding="utf-8"), data)
        else:
            OUT.write_text(js, encoding="utf-8", newline="\n")
    except (ValueError, OSError) as e:
        raise SystemExit(f"트윈 검증 실패 · {e}") from None
    print(f"트윈 케이스 {len(data['cases'])}건 · {len(js.encode())} bytes")


if __name__ == "__main__":
    main()
