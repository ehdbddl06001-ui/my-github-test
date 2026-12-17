"""변경 지문 생성. 절 편집만으로 권고 변경·철회를 추론하지 않는다."""
import argparse
import hashlib
import json
from pathlib import Path

import concepts

OUT = Path(__file__).resolve().parents[1] / "docs" / "knowledge-changes.js"
PREFIX = "window.MEDKOS_KNOWLEDGE_CHANGES="


def section_hashes(body):
    sections = {}
    for name, text in concepts.split_sections(body):
        sections.setdefault(name, []).append("\n".join(s.rstrip() for s in text.strip().splitlines()))
    return {k: hashlib.sha256("\n\n".join(v).encode()).hexdigest()[:16] for k, v in sections.items()}


def build(cards, previous=None):
    result = {}
    for cid, card in sorted(cards.items()):
        hashes = section_hashes(card["_body"])
        old = (previous or {}).get(cid)
        changed = []
        if old:
            before = old["sections"]
            changed = sorted(k for k in set(before) | set(hashes) if hashes.get(k) != before.get(k))
            if not changed:
                changed = old["changed"]
        result[cid] = dict(sections=hashes, changed=changed, changes=concepts.parse_change_log(card))
    return result


def serialize(payload):
    return PREFIX + json.dumps(payload, sort_keys=True, ensure_ascii=False, separators=(",", ":")) + ";\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="입력과 번들의 일치 및 재생성 안정성 검사")
    args = parser.parse_args()
    cards, errors = concepts.load_concepts(keep_body=True)
    fatal = [e for e in errors if "[WARN]" not in e]
    if fatal:
        raise SystemExit("\n".join(fatal))
    current = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
    previous = json.loads(current.removeprefix(PREFIX).strip().removesuffix(";")) if current else {}
    data = build(cards, previous)
    js = serialize(data)
    if args.check:
        if current != js or serialize(build(cards, data)) != js:
            raise SystemExit("knowledge-changes.js 재생성 필요")
    else:
        OUT.write_text(js, encoding="utf-8")
    print(f"정리본 {len(data)}건 · 명시적 변경 {sum(len(v['changes']) for v in data.values())}건")


if __name__ == "__main__":
    main()
