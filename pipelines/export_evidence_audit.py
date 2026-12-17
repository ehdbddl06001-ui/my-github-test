"""정리본 감사와 학습 신호를 합친다. 답안, 학습 이력과 개인 메모는 웹으로 내보내지 않는다."""
from __future__ import annotations

import json
from collections import defaultdict
from datetime import datetime, timedelta, timezone

import concept_queue
import concepts
import kr_guidelines
import learning_log

ROOT = concepts.ROOT
OUT = ROOT / "docs" / "evidence-audit.js"
P0 = "P0_critical_54"  # 최초 감사 때의 이름. 인원·개수 제한은 없다.
KST = timezone(timedelta(hours=9))
PUBMED = {"RetractionIn": "retracted", "ExpressionOfConcernIn": "concern",
          "ErratumIn": "corrected"}


def paper_status(records: list[dict], manual: str = "") -> str:
    """PubMed의 정정·철회 연결만 해석한다. URL 접근 성공이나 실패는 논문 상태가 아니다."""
    signals = {manual} if manual in concepts.RETRACTION_STATES else set()
    for record in records:
        if record.get("method") != "pubmed":
            continue
        try:
            refs = json.loads(record.get("fingerprint") or "null")
        except (TypeError, ValueError):
            continue
        if not isinstance(refs, list):
            continue
        if not refs and record.get("status") == "ok":
            signals.add("clean")
        for ref in refs:
            flag = PUBMED.get(str(ref).split(":", 1)[0])
            if flag:
                signals.add(flag)
    return next((s for s in reversed(concepts.RETRACTION_STATES) if s in signals), "")


def build(cards, events, objectives, checks, today, wrong_notes=None, diffs=None):
    schedule = learning_log.schedule(events, objectives)
    current = learning_log.states(events, objectives)
    history = learning_log.states(events + concept_queue.wrongnote_events(wrong_notes or {}, events), objectives)
    sources = defaultdict(list)
    for record in checks.values():
        for cid in record.get("concepts", []):
            sources[cid].append(record)
    rows = []
    for cid, card in sorted(cards.items()):
        audit = concepts.audit_card(card)
        extra = concepts.verification_fields(card)
        marks = audit["claims"] + audit["dagger"]
        due = schedule.get(cid, {}).get("due") or ""
        pending = bool(due and due <= today)
        wrong = cid in history and history[cid].wrongs > 0
        # 옛 오답노트만 있는 경우는 오답 연관 필터에 포함하되 복습 일정을 만들지 않는다.
        active = pending or (cid in current and current[cid].wrongs and cid not in schedule)
        quizzes = card.get("checks") or []
        missing = sum(concepts.quiz_quality(q) != "authored" for q in quizzes)
        tier = P0 if active and marks and missing else "P1" if marks and wrong else "P2" if marks else "P3"
        records = sources[cid]
        status = paper_status(records, extra.get("retraction_status"))
        flags = [r for r in records if r.get("status") in ("changed", "failed", "unchecked")]
        # 우선순위 점수는 검토 순서용이다. 의학적 신뢰도나 위험도와 무관하다.
        score = (1000 * {P0: 3, "P1": 2, "P2": 1, "P3": 0}[tier] +
                 100 * int(status in ("retracted", "concern")) + 50 * bool(flags) +
                 25 * (audit["review"] == "needs_revision") + min(marks, 20) +
                 min(audit["unread"], 10) + min(missing, 10))
        books = [s for s in card["sources"] if s.get("kind") == "textbook"]
        notes = [extra["guideline_diff"]] if extra.get("guideline_diff") else []
        for key in card.get("kr_diffs") or []:
            item = (diffs or {}).get(key, {})
            if item.get("verified") == "text":
                notes.append(" · ".join(str(item.get(f, "")) for f in ("topic", "kr_says", "harrison_says")))
            elif item:
                notes.append(str(item.get("topic", key)) + " · 원문 대조 대기")
        log = list(extra.get("verification_log") or [])
        for rec in sorted(records, key=lambda r: r.get("checked_at", "")):
            if rec.get("checked_at"):
                log.append(" · ".join([rec["checked_at"], rec.get("title") or "출처", rec.get("status", "unchecked")]))
        rows.append(dict(id=cid, title=card["title"], topic=card.get("topic", ""),
                         priority_tier=tier, priority_score=score, wrong_related=bool(marks and wrong),
                         marks=marks, unread=audit["unread"], review_status=audit["review"],
                         quiz_shortage=missing, textbook_total=len(books),
                         textbook_checked=sum(s.get("verified") == "text" for s in books),
                         guideline_diff=notes, retraction_status=status, source_alerts=len(flags),
                         verification_log=log))
    return sorted(rows, key=lambda row: (-row["priority_score"], row["id"]))


def collect():
    cards, errors = concepts.load_concepts(keep_body=True)
    hard = [e for e in errors if "[WARN]" not in e]
    if hard:
        raise ValueError("\n".join(hard))
    objectives = {q: m["objective"] for q, m in concepts.load_questions().items() if m.get("objective")}
    source_path = ROOT / "state" / "source_checks.json"
    checks = json.loads(source_path.read_text(encoding="utf-8")) if source_path.exists() else {}
    rows = build(cards, learning_log.load_all(), objectives, checks, datetime.now(KST).date().isoformat(),
                 concept_queue.load_wrong_notes(), {d["id"]: d for d in kr_guidelines.diff_items()})
    return cards, rows


def main():
    _, rows = collect()
    blob = json.dumps({"rows": rows}, ensure_ascii=False, separators=(",", ":"), default=str)
    OUT.write_text("window.MEDKOS_EVIDENCE_AUDIT=" + blob + ";\n", encoding="utf-8")
    print(f"{len(rows)}개 · 원문 대조 대기 {sum(bool(r['marks']) for r in rows)} · "
          f"오답 연관 {sum(r['wrong_related'] for r in rows)} · P0 {sum(r['priority_tier'] == P0 for r in rows)}")


if __name__ == "__main__":
    main()
