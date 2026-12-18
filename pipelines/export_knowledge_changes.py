"""변경 지문 생성. 절 편집만으로 권고 변경·철회를 추론하지 않는다.

파일 둘을 쓴다(2026-12-18 분리):
  · docs/knowledge-changes.js   — 화면(learn.js)이 읽는 것. 바뀐 절이나 명시적 변경(change_log)이 있는 정리본만 싣는다.
  · docs/knowledge-sections.json — 다음 실행 때 견줄 절 지문. 화면은 읽지 않는다.
전에는 지문까지 한 번들에 넣어 홈이 137 KB 를 막고 읽었는데, 화면이 쓰는 칸(changed · changes)은 291개 정리본 모두 비어 있었다.
"""
import argparse
import hashlib
import json
from pathlib import Path

import concepts

DOCS = Path(__file__).resolve().parents[1] / "docs"
OUT = DOCS / "knowledge-changes.js"
STATE = DOCS / "knowledge-sections.json"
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


def _dump(payload):
    return json.dumps(payload, sort_keys=True, ensure_ascii=False, separators=(",", ":"))


def serialize(payload):
    """전체 기록(지문 포함) — 재생성 안정성 비교용."""
    return PREFIX + _dump(payload) + ";\n"


def web(payload):
    """화면이 읽는 부분만 — 바뀐 절이나 명시적 변경이 있는 정리본."""
    return {cid: dict(changed=r["changed"], changes=r["changes"])
            for cid, r in payload.items() if r["changed"] or r["changes"]}


def serialize_web(payload):
    return PREFIX + _dump(web(payload)) + ";\n"


def serialize_state(payload):
    return _dump({cid: dict(sections=r["sections"], changed=r["changed"]) for cid, r in payload.items()}) + "\n"


def _usable(previous):
    return isinstance(previous, dict) and all(
        isinstance(r, dict) and isinstance(r.get("sections"), dict) and isinstance(r.get("changed"), list)
        for r in previous.values())


def load_previous(state=STATE, out=OUT):
    """지난 실행의 지문. 지문 파일이 없으면 옛 통합 번들에서 한 번 옮겨 온다. 읽지 못하면 빈 값(처음부터)."""
    try:
        if state.exists():
            previous = json.loads(state.read_text(encoding="utf-8"))
        elif out.exists():
            previous = json.loads(out.read_text(encoding="utf-8").removeprefix(PREFIX).strip().removesuffix(";"))
        else:
            return {}
    except json.JSONDecodeError as e:
        print(f"[WARN] 이전 변경 지문을 읽지 못해 처음부터 만듭니다({e.msg})")
        return {}
    # 옛 통합 번들에는 지문이 있고, 분리된 화면 번들에는 없다 — 지문 없는 기록은 견줄 수 없으니 버린다.
    return previous if _usable(previous) else {}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="입력과 번들의 일치 및 재생성 안정성 검사")
    args = parser.parse_args()
    cards, errors = concepts.load_concepts(keep_body=True)
    fatal = [e for e in errors if "[WARN]" not in e]
    if fatal:
        raise SystemExit("\n".join(fatal))
    data = build(cards, load_previous())
    js, state = serialize_web(data), serialize_state(data)
    if args.check:
        current_js = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
        current_state = STATE.read_text(encoding="utf-8") if STATE.exists() else ""
        if current_js != js or current_state != state or serialize_state(build(cards, data)) != state:
            raise SystemExit("knowledge-changes.js · knowledge-sections.json 재생성 필요")
    else:
        OUT.write_text(js, encoding="utf-8", newline="\n")
        STATE.write_text(state, encoding="utf-8", newline="\n")
    print(f"정리본 {len(data)}건 · 바뀐 절 {sum(bool(v['changed']) for v in data.values())}건 · "
          f"명시적 변경 {sum(len(v['changes']) for v in data.values())}건")


if __name__ == "__main__":
    main()
