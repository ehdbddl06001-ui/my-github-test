"""Build the offline public twin bundle from approved case JSON, with no network calls."""
import argparse
import json
from pathlib import Path

from variant_summary import load_review, load_snapshot
from twin_schema import ROOT, validate_twin_case

SOURCE = ROOT / "content/twin/cases"
OUT = ROOT / "docs/twin-cases.js"
PREFIX = "window.MEDKOS_TWIN_CASES = "


def read_cases(folder: Path):
    if folder.is_symlink() or not folder.is_dir():
        raise ValueError("케이스 폴더 필요")
    cases = []
    for file in sorted(folder.iterdir()):
        if file.is_symlink() or file.suffix != ".json" or not file.is_file() or file.stat().st_size > 128000:
            raise ValueError("케이스 폴더에는 작은 공개 JSON만 허용합니다.")
        case = json.loads(file.read_text(encoding="utf-8"))
        errors = validate_twin_case(case)
        if errors:
            raise ValueError("; ".join(errors))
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
        data = build()
        js = serialize(data)
        if args.check:
            if OUT.read_text(encoding="utf-8") != js:
                raise ValueError("twin-cases.js 재생성 필요")
        else:
            OUT.write_text(js, encoding="utf-8", newline="\n")
    except (ValueError, OSError) as e:
        raise SystemExit(f"트윈 검증 실패 · {e}") from None
    print(f"트윈 케이스 {len(data['cases'])}건 · {len(js.encode())} bytes")


if __name__ == "__main__":
    main()
