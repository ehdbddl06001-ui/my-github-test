"""30초 퀴즈 검수용 비공개 초안. 네 슬롯 중 세 개만 남겨 사람 검토 후 dry-run 한다."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import concepts
import export_evidence_audit as audit

DEFAULT = concepts.ROOT / ".private" / "quiz_workpack.json"


def scaffold(cards, rows, p0_only=True):
    entries = []
    for row in rows:
        if p0_only and row["priority_tier"] != audit.P0:
            continue
        card = cards[row["id"]]
        questions = []
        for i, item in enumerate(card.get("checks") or []):
            if concepts.quiz_quality(item) == "authored":
                continue
            questions.append(dict(index=i, q=item["q"], a=item["a"], previous=item.get("d", []),
                                  needs_human_review=True,
                                  d=[dict(text="", trap_type=t, rationale="") for t in concepts.TRAP_TYPES]))
        if questions:
            entries.append(dict(id=card["id"], hash=card["hash"], title=card["title"],
                                summary=card["summary"], context=card.get("_body", "").strip(),
                                sources=card["sources"], checks=questions))
    return {"version": 1, "instructions": "검토한 보기 3개만 남기고 원문 대조 후 문항별 검토 표시를 해제하세요.", "entries": entries}


def validate(pack, cards):
    """검토한 내용만 원본의 같은 질문에 대응시킨다. 내용이 바뀌었으면 다시 검토한다."""
    if not isinstance(pack, dict) or pack.get("version") != 1 or not isinstance(pack.get("entries"), list):
        raise ValueError("지원하지 않는 워크팩")
    if not pack["entries"] or pack.get("needs_human_review", False) is not False:
        raise ValueError("비어 있거나 검토 대기 중인 워크팩")
    changes = {}
    for entry in pack["entries"]:
        if not isinstance(entry, dict):
            raise ValueError("단원 형식 오류")
        cid = entry.get("id")
        card = cards.get(cid)
        if not card or not card.get("hash") or card["hash"] != entry.get("hash") or cid in changes:
            raise ValueError(f"{cid} 원본 변경·누락 또는 중복")
        if (not isinstance(entry.get("checks"), list) or not entry["checks"]
                or entry.get("needs_human_review", False) is not False):
            raise ValueError(f"{cid} 문항 없음 또는 검토 대기")
        answers = {q["a"].strip() for q in card["checks"]}
        changes[cid] = {}
        for item in entry["checks"]:
            if not isinstance(item, dict) or item.get("needs_human_review") is not False:
                raise ValueError(f"{cid} needs_human_review 해제 전에는 적용할 수 없습니다")
            i = item.get("index")
            if type(i) is not int or not 0 <= i < len(card["checks"]) or i in changes[cid]:
                raise ValueError(f"{cid} 문항 순번 오류")
            if any(item.get(k) != card["checks"][i][k] for k in ("q", "a")):
                raise ValueError(f"{cid} 기존 질문·정답과 불일치")
            ds = item.get("d")
            if not isinstance(ds, list) or len(ds) != 3 or not all(
                    isinstance(d, dict) and concepts.distractor_text(d) for d in ds):
                raise ValueError(f"{cid} 보기 3개에 각각 text, trap_type, rationale 필요")
            texts = {concepts.distractor_text(d) for d in ds}
            if len(texts) != 3 or texts & answers or len({d["trap_type"] for d in ds}) != 3:
                raise ValueError(f"{cid} 중복 보기·유형 또는 정답과 겹치는 보기")
            changes[cid][i] = [{k: d[k].strip() for k in ("text", "trap_type", "rationale")} for d in ds]
    return changes


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    make = commands.add_parser("scaffold")
    make.add_argument("--p0-only", action="store_true")
    make.add_argument("--out", type=Path, default=DEFAULT)
    for command in ("validate", "apply"):
        sub = commands.add_parser(command)
        sub.add_argument("file", nargs="?", type=Path, default=DEFAULT)
        if command == "apply":
            sub.add_argument("--dry-run", action="store_true", required=True)
    args = parser.parse_args(argv)
    try:
        if args.command == "scaffold":
            cards, rows = audit.collect()
            pack = scaffold(cards, rows, args.p0_only)
            args.out.parent.mkdir(parents=True, exist_ok=True)
            with args.out.open("x", encoding="utf-8") as f:  # 검토 중인 초안 보호
                json.dump(pack, f, ensure_ascii=False, indent=2, default=str)
            print(f"{args.out} · {len(pack['entries'])}개 단원 · 사람 검토 대기")
        else:
            pack = json.loads(args.file.read_text(encoding="utf-8"))
            cards, _ = concepts.load_concepts()
            changes = validate(pack, cards)
            if args.command == "apply":
                print(json.dumps(changes, ensure_ascii=False, indent=2))
            print(f"{len(changes)}개 단원 · {sum(map(len, changes.values()))}문항 검증 통과 · 원본 수정 없음")
    except (OSError, ValueError, TypeError) as e:
        parser.error(str(e))


if __name__ == "__main__":
    main()
