"""test_blind_check.py — blind_check.py 회귀(고정 픽스처만 — 실제 content · state 를 읽지 않는다).

  python pipelines/test_blind_check.py
"""
from __future__ import annotations

import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import blind_check as bc  # noqa: E402

SECRET_EXPL = "정답은 메틸렌블루이고 해설 비밀 문장이다"
SECRET_SUB = "Benzocaine Methemoglobinemia — Methylene Blue"
SECRET_DEC = "산소에 반응하지 않는 청색증과 메트헤모글로빈 38 % 는 메틸렌블루"


def meta(i: int, topic: str = "Hematology", answer: str = "D", **kw) -> dict:
    m = {
        "id": f"kmle-2099-{i:04d}", "type": "kmle", "topic": topic,
        "subtopic": SECRET_SUB, "source": "SECRET-SOURCE-X", "tags": ["methemoglobinemia-secret"],
        "stem": f"{20 + i}세 남자가 인후 분무 뒤 청색증으로 왔다. 가장 적절한 치료는?",
        "choices": ["A. 고압산소", "B. 교환수혈", "C. 아스코르브산", "D. 메틸렌블루", "E. 하이드록소코발라민"],
        "answer": answer, "answer_separated": True, "explanation": SECRET_EXPL,
        "objective": "cn.heme.secret-objective", "version": 1,
        "vitals": [{"name": "맥박", "value": "108회/분"}],
        "labs": [{"name": "메트헤모글로빈", "value": "38 %", "ref": "< 1.5"}],
        "design": {"target": "치료", "decision": SECRET_DEC, "summary": SECRET_DEC + " 요약"},
        "distractors": {"C": {"tempting": "비밀"}},
    }
    m.update(kw)
    return m


def bank_of(metas: list[dict]) -> dict:
    out = {}
    for m in metas:
        exam = "usmle" if m["id"].startswith("usmle") else "kmle"
        out[m["id"]] = {"id": m["id"], "exam": exam, "subject": bc.subject_of(m, exam), "meta": m,
                        "path": Path(f"/x/{m['id']}-secret-slug.md")}
    return out


def test_dump_hides_answer_and_everything_that_leaks() -> None:
    bank = bank_of([meta(1)])
    rec = bc.blind_item(bank["kmle-2099-0001"])
    blob = json.dumps(rec, ensure_ascii=False)
    for k in bc.LEAKY_FIELDS:
        assert k not in rec, k
    for secret in (SECRET_EXPL, SECRET_SUB, SECRET_DEC, "SECRET-SOURCE-X", "methemoglobinemia-secret",
                   "cn.heme.secret-objective", "secret-slug", "비밀"):
        assert secret not in blob, secret
    assert '"answer"' not in blob and '"key"' not in blob
    assert rec["choices"][3] == "D. 메틸렌블루"        # 보기는 그대로(글자만 다시 붙인다)
    assert rec["labs"][0]["ref"] == "< 1.5" and rec["vitals"][0]["value"] == "108회/분"
    assert bc.leak_check(rec, bank["kmle-2099-0001"]["meta"]) == []


def test_leak_check_catches_a_leak() -> None:
    m = meta(2)
    rec = bc.blind_item(bank_of([m])["kmle-2099-0002"])
    rec["hint"] = SECRET_EXPL
    assert bc.leak_check(rec, m)
    rec2 = dict(rec, answer="D")
    assert any("answer" in p or "정답" in p for p in bc.leak_check(rec2, m))


def test_figure_caption_is_scrubbed() -> None:
    svg = ('<svg aria-label="ECG afib · 112 bpm · 25 mm/s"><polyline points="0,0"/>'
           '<text class="cap" x="4" y="9">afib · 112 bpm · 25 mm/s, 10 mm/mV</text></svg>')
    out = bc.scrub_svg(svg)
    assert "afib" not in out and "polyline" in out


def test_record_match_and_fingerprint() -> None:
    bank = bank_of([meta(1), meta(2), meta(3)])
    res = {"kmle-2099-0001": {"choice": "D", "confidence": "높음", "reason": "r"},
           "kmle-2099-0002": {"choice": "C", "confidence": "중간", "reason": "r"},
           "kmle-2099-0003": {"choice": "D", "confidence": "낮음", "ambiguous": True, "ambiguous_choices": ["C", "D"]},
           "not-in-bank": {"choice": "A"}}
    store = bc.record(res, bank, solver="m", groups={"kmle-2099-0001": "wrong"}, day="2099-01-01")
    assert set(store) == {"kmle-2099-0001", "kmle-2099-0002", "kmle-2099-0003"}
    assert store["kmle-2099-0001"]["match"] and store["kmle-2099-0001"]["group"] == "wrong"
    assert store["kmle-2099-0001"]["confidence"] == "high"
    assert not store["kmle-2099-0002"]["match"] and store["kmle-2099-0002"]["key"] == "D"
    pend = {p["id"] for p in bc.pending_mismatches(store)}
    assert pend == {"kmle-2099-0002", "kmle-2099-0003"}       # 불일치 + 모호
    bc.judge(store, "kmle-2099-0002", "solver", note="풀이자 오답", day="2099-01-02")
    assert {p["id"] for p in bc.pending_mismatches(store)} == {"kmle-2099-0003"}
    bc.judge(store, "kmle-2099-0003", "hold", note="사람 판단")
    assert [p["held"] for p in bc.pending_mismatches(store)] == [True]
    s = bc.summarize(store)
    assert s["overall"]["n"] == 3 and s["overall"]["match"] == 2
    # 문항이 바뀌면 지문값이 바뀌고 재검증 대상이 된다(해설만 바뀌면 그대로)
    assert bc.stale(store, bank) == []
    bank["kmle-2099-0001"]["meta"]["explanation"] = "고친 해설"
    assert bc.stale(store, bank) == []
    bank["kmle-2099-0001"]["meta"]["answer"] = "C"
    assert bc.stale(store, bank) == ["kmle-2099-0001"]
    bank["kmle-2099-0002"]["meta"]["labs"] = [{"name": "메트헤모글로빈", "value": "3 %", "ref": "< 1.5"}]
    assert bc.stale(store, bank) == ["kmle-2099-0001", "kmle-2099-0002"]
    # 다시 풀면 이전 결과는 previous 로
    bc.record({"kmle-2099-0001": {"choice": "C"}}, bank, solver="m2", store=store)
    assert store["kmle-2099-0001"]["match"] and store["kmle-2099-0001"]["previous"][0]["solver"] == "m"
    assert store["kmle-2099-0001"]["group"] == "wrong"
    # 고친 문항을 다시 풀면 판정(fixed)이 따라온다
    bc.judge(store, "kmle-2099-0003", "key", note="키 오류", fixed=True)
    bank["kmle-2099-0003"]["meta"]["answer"] = "C"
    bc.record({"kmle-2099-0003": {"choice": "C"}}, bank, solver="m2", store=store, day="2099-02-01")
    assert store["kmle-2099-0003"]["verdict"]["class"] == "key"
    assert store["kmle-2099-0003"]["verdict"]["rechecked"] == "2099-02-01"


def test_fingerprint_handles_mixed_yaml_keys() -> None:
    m = meta(4, labs=[{"name": "x", "value": 1, 840: None}])
    assert len(bc.fingerprint(m)) == 16


def test_select_reproducible_and_balanced() -> None:
    metas = [meta(i, topic=t) for i, t in enumerate(["Cardiology"] * 30 + ["Hematology"] * 30 + ["Medical Law"] * 3, 1)]
    metas += [meta(100 + i, topic="Physiology", id=f"usmle-2099-{i:04d}", step="Step 1", exam_subject="Physiology")
              for i in range(10)]
    bank = bank_of(metas)
    wrong = {"kmle-2099-0001", "kmle-2099-0031", "gone-id"}
    seen = wrong | {"kmle-2099-0002"}
    a = bc.select(bank, wrong, seen, seed=7, sample=20)
    b = bc.select(bank, wrong, seen, seed=7, sample=20)
    c = bc.select(bank, wrong, seen, seed=8, sample=20)
    assert a["items"] == b["items"] and a["items"] != c["items"]
    ids = [x["id"] for x in a["items"]]
    assert len(ids) == len(set(ids))
    assert [x["id"] for x in a["items"] if x["group"] == "wrong"] == ["kmle-2099-0001", "kmle-2099-0031"]
    smp = [x for x in a["items"] if x["group"] == "sample"]
    assert len(smp) == 20 and not {x["id"] for x in smp} & seen
    assert a["quota"] == {"kmle": 17, "usmle": 3}                 # 안 푼 문항 60:10 비중
    by = {}
    for x in smp:
        by[x["subject"]] = by.get(x["subject"], 0) + 1
    assert by["Medical Law"] == 3 and abs(by["Cardiology"] - by["Hematology"]) <= 1   # 과목별로 고르게


def test_dump_writes_batches_without_secrets() -> None:
    metas = [meta(i) for i in range(1, 8)]
    bank = bank_of(metas)
    sel = {"seed": 1, "exams": ["kmle"], "items": [{"id": m["id"], "group": "sample"} for m in metas]}
    with tempfile.TemporaryDirectory() as d:
        files = bc.dump(sel, Path(d), batch=3, bank=bank, render_png=False)
        assert len(files) == 3
        n = 0
        for f in files:
            body = f.read_text(encoding="utf-8") + f.with_suffix(".md").read_text(encoding="utf-8")
            for secret in (SECRET_EXPL, SECRET_SUB, SECRET_DEC, "SECRET-SOURCE-X"):
                assert secret not in body
            n += len(json.loads(f.read_text(encoding="utf-8"))["items"])
        assert n == 7


def test_history_reads_period_chunks() -> None:
    """옛 events.json 이 조각으로 옮겨진 뒤(2026-12-11 migrate)에도 틀린 문항을 찾는다 — 폴더를 주면 조각을 읽는다."""
    import learning_log as ll
    with tempfile.TemporaryDirectory() as d:
        sync = Path(d) / "learning_sync"
        sync.mkdir()
        ll.write_to_chunks([
            {"eid": "c1", "kind": "answer", "t": "2099-01-03T00:00:00Z", "day": "2099-01-03", "qid": "kmle-2099-0011", "ok": False},
            {"eid": "c2", "kind": "answer", "t": "2099-01-25T00:00:00Z", "day": "2099-01-25", "qid": "kmle-2099-0012", "ok": True},
        ], sync)
        assert not (sync / "events.json").exists() and len(list(sync.glob("events-*.json"))) == 2
        wrong, seen = bc.history(sync, Path(d) / "none")
        assert wrong == {"kmle-2099-0011"}, wrong
        assert seen == {"kmle-2099-0011", "kmle-2099-0012"}, seen


def test_history_reads_events_and_wrong_notes() -> None:
    with tempfile.TemporaryDirectory() as d:
        ev = Path(d) / "events.json"
        ev.write_text(json.dumps({"events": [
            {"eid": "e1", "kind": "answer", "t": "2099-01-01T00:00:00Z", "qid": "kmle-2099-0001", "ok": False},
            {"eid": "e2", "kind": "answer", "t": "2099-01-01T00:00:00Z", "qid": "kmle-2099-0002", "ok": True},
            {"eid": "e3", "kind": "answer", "t": "2099-01-01T00:00:00Z", "qid": "cn.x#v1", "ok": False, "mode": "variant"},
        ]}), encoding="utf-8")
        wd = Path(d) / "wrong"
        wd.mkdir()
        (wd / "usmle.json").write_text(json.dumps({"items": {"usmle-2099-0009": {"id": "usmle-2099-0009"}}}), encoding="utf-8")
        wrong, seen = bc.history(ev, wd)
        assert wrong == {"kmle-2099-0001", "usmle-2099-0009"}
        assert seen == {"kmle-2099-0001", "kmle-2099-0002", "usmle-2099-0009"}


def main() -> int:
    tests = [v for k, v in sorted(globals().items()) if k.startswith("test_") and callable(v)]
    for t in tests:
        t()
        print(f"ok  {t.__name__}")
    print(f"{len(tests)} passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
