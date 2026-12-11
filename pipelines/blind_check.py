"""blind_check.py — 문항 정답 독립 검증(블라인드 풀이 대조, 2026-12-11).

왜: 문항은 모두 LLM 이 썼고(`review_status: unreviewed`) 지금 검사는 형식 린트뿐이다. 정답 키가 틀리면
학습자가 틀린 내용을 배운다. 그래서 **답을 가린 채** 다른 풀이자(새 모델 세션)가 풀게 하고 정답 키와 맞춰 본다.
불일치 · 모호 문항만 사람이(또는 PC 세션이) 해리슨 22판 · 지침 원문으로 판정한다.

단계(결정론은 여기서, 풀이와 판정은 밖에서)
  select  대상 고르기 — ① 학습 기록 · 오답노트에서 **틀린 적 있는** 글 문항 전부 ② 안 푼 글 문항에서 과목별로
          고르게 뽑은 무작위 표본(씨앗 고정, KMLE · USMLE 는 안 푼 문항 수 비중대로). 영상은 `--exam imaging` 으로만.
  dump    풀이자에게 줄 묶음(JSON + 읽기 쉬운 글). **앱이 채점 전에 보여 주는 것만** — 과목 · 증례 · 활력징후 ·
          검사표 · 그림(PNG 로 그려 경로만) · 묻는 말 · 보기. 정답 · 해설 · design · subtopic · 태그 · 출처 · objective ·
          distractors · 파일 경로는 넣지 않는다. 심전도 그림 아래 캡션(합성 리듬 이름 · PTB-XL 기록 이름)도 지운다.
  record  풀이 결과 → `state/blind_checks.json`(문항 id → 지문값 · 날짜 · 풀이 모델 · 고른 답 · 정답 키 · 일치 · 확신도 ·
          메모 · 판정). 문항 파일(frontmatter)은 건드리지 않는다.
  judge   불일치 · 모호 판정: key(가 정답 키 오류) · stem(나 발문 모호 · 복수 정답) · expl(다 해설 오류) ·
          solver(라 풀이자 오답) · hold(판정 보류 — 사람 판단).
  report  일치율(전체 · 종목 · 과목 · 틀린 문항 대 표본), 불일치 · 모호 목록, 재검증 대상(지문값이 바뀐 문항).

다른 스크립트가 부르는 함수: `pending_mismatches()` — 아직 판정이 안 끝난 불일치 · 모호 목록(문항 오류 신고 큐가 잇는다).

지문값(fingerprint) = 발문 · 보기 · 정답 · 활력징후 · 검사 · 그림 명세의 해시. 문항을 고치면 값이 달라져
`stale()` 이 「재검증 대상」으로 돌려준다.

사용(PC: PYTHONIOENCODING=utf-8 PYTHONUTF8=1)
  python pipelines/blind_check.py select --seed 20261211 --sample 100 --out <dir>/selection.json
  python pipelines/blind_check.py dump --selection <dir>/selection.json --out <dir> --batch 27
  python pipelines/blind_check.py record --results <dir>/answers_01.json --solver claude-opus-5-5 [--selection …]
  python pipelines/blind_check.py judge <qid> --cls key --note "…" --source "Harrison 22e …" [--fixed]
  python pipelines/blind_check.py report [--json]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import random
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable

sys.path.insert(0, str(Path(__file__).resolve().parent))
from frontmatter import load  # noqa: E402
from learning_log import load_events_arg  # noqa: E402  (읽기 함수만 쓴다)

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
STORE = ROOT / "state" / "blind_checks.json"
EVENTS = ROOT / "state" / "learning_sync"      # 학습 기록 폴더(기간 조각 events-*.json + 옛 events.json) — 파일 하나를 줘도 읽는다
WRONG_DIR = ROOT / "state" / "wrong_sync"
TEXT_EXAMS = ("kmle", "usmle")
LETTERS = "ABCDE"
CIRCLED = "①②③④⑤"
VERDICTS = {
    "key": "(가) 정답 키 오류",
    "stem": "(나) 발문 모호 · 복수 정답",
    "expl": "(다) 키는 맞고 해설 오류 · 부족",
    "solver": "(라) 풀이자 오답 — 문항 문제 없음",
    "hold": "판정 보류(사람 판단 필요)",
}
CONF = {"높음": "high", "중간": "medium", "낮음": "low", "high": "high", "medium": "medium", "low": "low"}

# 풀이자에게 절대 주지 않는 필드(답이 새는 것). dump 는 허용 목록으로 만들고, 시험이 이 목록으로 다시 본다.
LEAKY_FIELDS = ("answer", "explanation", "design", "subtopic", "tags", "source", "objective", "distractors",
                "case_path", "appendix", "related", "confidence", "weak_point", "track", "review_status",
                "review_note", "title", "attribution", "authoring_key", "caption", "path")


# ── 날짜 · 지문값 ─────────────────────────────────────────────────────────

def kst_today() -> str:
    return (datetime.now(timezone.utc) + timedelta(hours=9)).strftime("%Y-%m-%d")


def answer_letter(meta: dict) -> str:
    a = str(meta.get("answer", "")).strip()
    if a in CIRCLED:
        return LETTERS[CIRCLED.index(a)]
    return a[:1].upper()


def _plain(v: Any) -> Any:
    """YAML 이 만든 섞인 키(숫자 · 글)를 글 키로 — 정렬 가능한 JSON 으로."""
    if isinstance(v, dict):
        return {str(k): _plain(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [_plain(x) for x in v]
    return v


def fingerprint(meta: dict) -> str:
    """발문 + 보기 + 정답(+ 활력징후 · 검사 · 그림 명세)의 해시. 문항이 바뀌면 값이 바뀐다."""
    core = {
        "stem": str(meta.get("stem", "")).strip(),
        "choices": [str(c).strip() for c in (meta.get("choices") or [])],
        "answer": answer_letter(meta),
        "vitals": meta.get("vitals") or [],
        "labs": meta.get("labs") or [],
        "figure": meta.get("figure") or None,
    }
    raw = json.dumps(_plain(core), ensure_ascii=False, sort_keys=True, default=str)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]


# ── 문항 은행 ─────────────────────────────────────────────────────────────

def exam_dirs(exam: str, root: Path = CONTENT) -> list[Path]:
    if exam == "kmle":
        return sorted((root / "kmle").rglob("*.md"))
    if exam == "usmle":
        return sorted((root / "usmle").glob("*.md"))
    if exam == "imaging":
        return sorted((root / "imaging").rglob("*.md"))
    raise ValueError(exam)


def subject_of(meta: dict, exam: str) -> str:
    if exam == "usmle":
        return f'{meta.get("step", "")} {meta.get("exam_subject") or meta.get("topic", "")}'.strip()
    if exam == "imaging":
        return str(meta.get("kmle_topic") or meta.get("topic") or "")
    return str(meta.get("topic") or "")


def load_bank(exams: Iterable[str] = TEXT_EXAMS, root: Path = CONTENT) -> dict[str, dict]:
    """{id: {id, exam, subject, meta, path}} — 문제형 카드만."""
    bank: dict[str, dict] = {}
    for exam in exams:
        for p in exam_dirs(exam, root):
            d = load(p)
            m = d.meta
            if not m.get("id") or not m.get("stem") or not m.get("choices"):
                continue
            bank[str(m["id"])] = {"id": str(m["id"]), "exam": exam, "subject": subject_of(m, exam),
                                  "meta": m, "path": p}
    return bank


# ── 학습 기록(읽기만) ─────────────────────────────────────────────────────

def history(events_path: Path = EVENTS, wrong_dir: Path = WRONG_DIR) -> tuple[set[str], set[str]]:
    """(틀린 적 있는 문항 id, 푼 적 있는 문항 id). 학습 기록 · 오답노트는 고치지 않는다."""
    wrong: set[str] = set()
    seen: set[str] = set()
    for e in load_events_arg(str(events_path)):
        if e.get("kind") != "answer" or e.get("mode") == "variant":
            continue
        q = str(e.get("qid") or "")
        if not q or "#" in q:
            continue
        seen.add(q)
        if e.get("ok") is False:
            wrong.add(q)
    if wrong_dir.exists():
        for f in sorted(wrong_dir.glob("*.json")):
            try:
                data = json.loads(f.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                continue
            items = data.get("items") if isinstance(data, dict) else data
            if isinstance(items, dict):
                ids = list(items.keys())
            elif isinstance(items, list):
                ids = [str(x.get("id")) for x in items if isinstance(x, dict)]
            else:
                ids = []
            wrong.update(i for i in ids if i)
            seen.update(i for i in ids if i)
    return wrong, seen


# ── select ───────────────────────────────────────────────────────────────

def _alloc(total: int, sizes: dict[str, int]) -> dict[str, int]:
    """비중대로 나누기(최대 나머지법)."""
    pool = sum(sizes.values())
    if pool == 0 or total <= 0:
        return {k: 0 for k in sizes}
    raw = {k: total * v / pool for k, v in sizes.items()}
    out = {k: min(int(r), sizes[k]) for k, r in raw.items()}
    rest = sorted(sizes, key=lambda k: (-(raw[k] - int(raw[k])), k))
    i = 0
    while sum(out.values()) < min(total, pool) and rest:
        k = rest[i % len(rest)]
        if out[k] < sizes[k]:
            out[k] += 1
        i += 1
    return out


def _even_by_subject(items: list[dict], n: int, rng: random.Random) -> list[str]:
    """과목별로 고르게 — 과목 순서를 섞고 한 문항씩 돌아가며 뽑는다(작은 과목이 바닥나면 나머지가 채운다)."""
    by: dict[str, list[str]] = defaultdict(list)
    for it in sorted(items, key=lambda x: x["id"]):
        by[it["subject"]].append(it["id"])
    subjects = sorted(by)
    rng.shuffle(subjects)
    for s in subjects:
        rng.shuffle(by[s])
    picked: list[str] = []
    while len(picked) < n and any(by[s] for s in subjects):
        for s in subjects:
            if by[s] and len(picked) < n:
                picked.append(by[s].pop())
    return picked


def select(bank: dict[str, dict], wrong: set[str], seen: set[str], *, seed: int, sample: int,
           exams: Iterable[str] = TEXT_EXAMS) -> dict:
    exams = tuple(exams)
    rng = random.Random(seed)
    wrong_ids = sorted(q for q in wrong if q in bank and bank[q]["exam"] in exams)
    pool = [it for q, it in sorted(bank.items()) if it["exam"] in exams and q not in seen and q not in wrong]
    sizes = Counter(it["exam"] for it in pool)
    quota = _alloc(sample, {e: sizes.get(e, 0) for e in exams})
    sample_ids: list[str] = []
    for e in exams:
        sample_ids += _even_by_subject([it for it in pool if it["exam"] == e], quota[e], rng)
    items = [{"id": q, "group": "wrong", "exam": bank[q]["exam"], "subject": bank[q]["subject"]} for q in wrong_ids]
    items += [{"id": q, "group": "sample", "exam": bank[q]["exam"], "subject": bank[q]["subject"]} for q in sample_ids]
    pool_by_subject = Counter((it["exam"], it["subject"]) for it in pool)
    return {"format": "medkos-blind-selection/1", "seed": seed, "created": kst_today(),
            "exams": list(exams), "quota": quota, "items": items,
            "pool": {f"{e}|{s}": n for (e, s), n in sorted(pool_by_subject.items())}}


# ── dump ─────────────────────────────────────────────────────────────────

_CAP = re.compile(r'<text class="cap"[^>]*>.*?</text>', re.S)
_ARIA = re.compile(r'aria-label="[^"]*"')


def scrub_svg(svg: str) -> str:
    """그림 캡션 · aria-label 을 지운다(합성 리듬 이름 · PTB-XL 기록 이름이 답을 말한다)."""
    return _ARIA.sub('aria-label="ECG"', _CAP.sub("", svg or ""))


def figure_svg(meta: dict, name: str = "") -> str:
    fig = meta.get("figure")
    if not isinstance(fig, dict) or fig.get("type") == "image":
        return ""
    from export_usmle_web import render_figure   # 앱 번들과 같은 그리기
    return scrub_svg(render_figure(fig, name))


def svg_to_png(svgs: dict[str, str], outdir: Path) -> dict[str, str]:
    """{qid: svg} → {qid: png 경로}. Chromium(Playwright)이 없으면 빈 사전."""
    if not svgs:
        return {}
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return {}
    out: dict[str, str] = {}
    outdir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(device_scale_factor=2)
        for q, svg in svgs.items():
            pg.set_content(f'<html><body style="margin:0;background:#fff">{svg}</body></html>')
            el = pg.query_selector("svg")
            if el is None:
                continue
            p = outdir / f"fig_{q}.png"
            el.screenshot(path=str(p))
            out[q] = str(p)
        b.close()
    return out


def blind_item(it: dict, png: str | None = None) -> dict:
    """풀이자에게 보이는 것만(허용 목록). 앱 renderQuestion(채점 전)과 같은 정보."""
    m, exam = it["meta"], it["exam"]
    choices = []
    for i, c in enumerate(m.get("choices") or []):
        txt = re.sub(r"^\s*(?:[A-E][.)]|[①②③④⑤])\s*", "", str(c)).strip()
        choices.append(f"{LETTERS[i]}. {txt}")
    rec: dict[str, Any] = {
        "qid": it["id"],
        "exam": {"kmle": "한국 의사국가시험형", "usmle": "USMLE", "imaging": "영상 문항"}[exam],
        "subject": it["subject"],
        "stem": str(m.get("stem", "")).strip(),
        "vitals": [{"name": str(v.get("name", "")), "value": str(v.get("value", ""))}
                   for v in (m.get("vitals") or []) if isinstance(v, dict)],
        "labs": [{"name": str(v.get("name", "")), "value": str(v.get("value", "")), "ref": str(v.get("ref", "") or "")}
                 for v in (m.get("labs") or []) if isinstance(v, dict)],
        "choices": choices,
    }
    fig = m.get("figure")
    if isinstance(fig, dict):
        if fig.get("type") == "image" and fig.get("src"):
            rec["figure"] = {"kind": "image", "file": str((ROOT / "docs" / str(fig["src"])).resolve())}
        elif png:
            rec["figure"] = {"kind": "ecg", "file": png}
        else:
            rec["figure"] = {"kind": "missing", "note": "그림이 있는 문항이지만 이미지를 만들지 못했다 — 그림 없이 판단하고 정보 부족이면 모호로 표시"}
    return rec


def leak_check(rec: dict, meta: dict) -> list[str]:
    """dump 레코드에 답이 새는 흔적이 있으면 이유 목록(시험 · dump 둘 다 쓴다)."""
    problems = []
    blob = json.dumps(rec, ensure_ascii=False)
    for k in LEAKY_FIELDS:
        if k in rec:
            problems.append(f"필드 {k}")
    for k in ("subtopic", "explanation"):
        v = str(meta.get(k) or "").strip()
        if len(v) >= 8 and v in blob:
            problems.append(f"{k} 글")
    d = meta.get("design") or {}
    if isinstance(d, dict):
        for k in ("decision", "summary", "discriminator"):
            v = str(d.get(k) or "").strip()
            if len(v) >= 12 and v in blob:
                problems.append(f"design.{k} 글")
    for t in meta.get("tags") or []:
        t = str(t)
        if len(t) >= 6 and re.search(r'"' + re.escape(t) + r'"', blob):
            problems.append(f"태그 {t}")
    if re.search(r'"(answer|correct|key)"\s*:', blob):
        problems.append("정답 키")
    return problems


INSTRUCTIONS = (
    "저장소 · 다른 폴더 · 웹을 열지 말고 이 파일의 문항만 읽고 푼다. 한국 의사국가시험 · USMLE 표준(해리슨 · 주요 지침) 기준. "
    "문항마다 {choice: 보기 글자 A~E, confidence: 높음|중간|낮음, reason: 한 줄 근거, ambiguous: true|false, "
    "ambiguous_choices: [정답이 될 수 있는 보기 글자들], note: 정보 부족 · 오류 의심 메모}를 qid 를 열쇠로 하는 JSON 사전으로 쓴다. "
    "그림(figure.file)이 있으면 그 이미지를 열어 본다."
)


def render_text(batch: list[dict], title: str) -> str:
    out = [f"# {title}", "", INSTRUCTIONS, ""]
    for i, r in enumerate(batch, 1):
        out += [f"## {i}. {r['qid']}  [{r['exam']} · {r['subject']}]", "", r["stem"], ""]
        if r["vitals"]:
            out.append("활력징후: " + " · ".join(f"{v['name']} {v['value']}" for v in r["vitals"]))
        if r["labs"]:
            out.append("검사: ")
            out += [f"  - {v['name']}: {v['value']}" + (f" (참고치 {v['ref']})" if v["ref"] else "") for v in r["labs"]]
        if r.get("figure"):
            f = r["figure"]
            out.append(f"그림: {f.get('file') or f.get('note')}")
        out += [""] + r["choices"] + [""]
    return "\n".join(out)


def dump(selection: dict, outdir: Path, *, batch: int = 27, seed: int | None = None,
         bank: dict[str, dict] | None = None, render_png: bool = True) -> list[Path]:
    exams = selection.get("exams") or list(TEXT_EXAMS)
    bank = bank if bank is not None else load_bank(exams)
    ids = [x["id"] for x in selection["items"] if x["id"] in bank]
    rng = random.Random(selection.get("seed", 0) if seed is None else seed)
    ids = sorted(ids)
    rng.shuffle(ids)                     # 틀린 문항 · 표본 · 과목을 섞는다(풀이자가 묶음 성격을 모르게)
    svgs = {q: figure_svg(bank[q]["meta"], q) for q in ids}
    svgs = {q: s for q, s in svgs.items() if s}
    pngs = svg_to_png(svgs, outdir / "figs") if render_png else {}
    outdir.mkdir(parents=True, exist_ok=True)
    written = []
    n_b = max(1, -(-len(ids) // batch))
    size = -(-len(ids) // n_b)           # 묶음 크기를 고르게
    for b in range(n_b):
        chunk = ids[b * size:(b + 1) * size]
        recs = [blind_item(bank[q], pngs.get(q)) for q in chunk]
        for q, r in zip(chunk, recs):
            bad = leak_check(r, bank[q]["meta"])
            if bad:
                raise SystemExit(f"[누설] {q}: {bad}")
        name = f"batch_{b + 1:02d}"
        (outdir / f"{name}.json").write_text(json.dumps({"instructions": INSTRUCTIONS, "items": recs},
                                                        ensure_ascii=False, indent=1), encoding="utf-8")
        (outdir / f"{name}.md").write_text(render_text(recs, name), encoding="utf-8")
        written.append(outdir / f"{name}.json")
    return written


# ── store · record · judge ───────────────────────────────────────────────

def read_store(path: Path = STORE) -> dict[str, dict]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


def write_store(store: dict, path: Path = STORE) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(dict(sorted(store.items())), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def _norm_choice(v: Any) -> str:
    s = str(v or "").strip()
    if s[:1] in CIRCLED:
        return LETTERS[CIRCLED.index(s[:1])]
    m = re.match(r"^\(?([A-Ea-e])\b", s)
    return m.group(1).upper() if m else ""


def record(results: dict, bank: dict[str, dict], *, solver: str, groups: dict[str, str] | None = None,
           store: dict | None = None, day: str | None = None) -> dict:
    """풀이 결과를 저장소 사전에 적는다(같은 문항을 다시 풀면 이전 결과는 previous 로 옮긴다)."""
    store = {} if store is None else store
    groups = groups or {}
    day = day or kst_today()
    if isinstance(results, list):
        results = {str(r.get("qid")): r for r in results if isinstance(r, dict)}
    for q, r in results.items():
        if q not in bank or not isinstance(r, dict):
            continue
        it = bank[q]
        key = answer_letter(it["meta"])
        chosen = _norm_choice(r.get("choice") or r.get("answer"))
        amb = bool(r.get("ambiguous"))
        amb_choices = sorted({_norm_choice(x) for x in (r.get("ambiguous_choices") or []) if _norm_choice(x)})
        entry = {
            "exam": it["exam"], "subject": it["subject"],
            "group": groups.get(q) or (store.get(q) or {}).get("group") or "",
            "fingerprint": fingerprint(it["meta"]), "version": it["meta"].get("version"),
            "checked_at": day, "solver": solver,
            "chosen": chosen, "key": key, "match": chosen == key,
            "confidence": CONF.get(str(r.get("confidence", "")).strip(), str(r.get("confidence", "")).strip()),
            "reason": str(r.get("reason") or "").strip(),
            "ambiguous": amb, "ambiguous_choices": amb_choices,
            "note": str(r.get("note") or "").strip(),
        }
        old = store.get(q)
        if old:
            prev = old.get("previous") or []
            prev.append({k: old.get(k) for k in ("fingerprint", "checked_at", "solver", "chosen", "key", "match", "verdict")})
            entry["previous"] = prev
            v = old.get("verdict") or {}
            if v.get("fixed") and old.get("fingerprint") != entry["fingerprint"]:
                # 고친 뒤 다시 푼 것 — 판정(무엇이 틀렸고 고쳤나)은 그 문항의 기록으로 남긴다
                entry["verdict"] = dict(v, rechecked=day)
        store[q] = entry
    return store


def judge(store: dict, qid: str, cls: str, *, note: str, source: str = "", fixed: bool = False,
          day: str | None = None) -> dict:
    if cls not in VERDICTS:
        raise ValueError(f"분류는 {list(VERDICTS)} 중 하나")
    if qid not in store:
        raise KeyError(qid)
    store[qid]["verdict"] = {"class": cls, "label": VERDICTS[cls], "note": note, "source": source,
                             "fixed": bool(fixed), "decided_at": day or kst_today()}
    return store


def needs_review(e: dict) -> bool:
    return (not e.get("match")) or bool(e.get("ambiguous"))


def pending_mismatches(store: dict | None = None) -> list[dict]:
    """아직 판정이 안 끝난(판정 없음 · 보류) 불일치 · 모호 문항. 다른 스크립트(문항 오류 신고 큐)가 부른다."""
    store = read_store() if store is None else store
    out = []
    for q, e in sorted(store.items()):
        v = (e.get("verdict") or {}).get("class")
        if needs_review(e) and v in (None, "hold"):
            out.append({"id": q, "exam": e.get("exam"), "subject": e.get("subject"), "key": e.get("key"),
                        "chosen": e.get("chosen"), "ambiguous": e.get("ambiguous"),
                        "ambiguous_choices": e.get("ambiguous_choices"), "reason": e.get("reason"),
                        "held": v == "hold", "checked_at": e.get("checked_at")})
    return out


def stale(store: dict, bank: dict[str, dict]) -> list[str]:
    """기록한 뒤 문항이 바뀐(지문값이 다른) 문항 — 다시 풀어야 한다."""
    return sorted(q for q, e in store.items() if q in bank and fingerprint(bank[q]["meta"]) != e.get("fingerprint"))


# ── report ───────────────────────────────────────────────────────────────

def _rate(es: list[dict]) -> dict:
    n = len(es)
    m = sum(1 for e in es if e.get("match"))
    return {"n": n, "match": m, "rate": round(m / n, 3) if n else None,
            "ambiguous": sum(1 for e in es if e.get("ambiguous"))}


def summarize(store: dict) -> dict:
    es = list(store.values())
    out: dict[str, Any] = {"overall": _rate(es)}
    for k in ("exam", "group", "subject", "solver"):
        g: dict[str, list] = defaultdict(list)
        for e in es:
            g[str(e.get(k) or "")].append(e)
        out[k] = {kk: _rate(v) for kk, v in sorted(g.items())}
    rev = [dict(id=q, **{k: e.get(k) for k in ("exam", "subject", "group", "key", "chosen", "confidence",
                                                "ambiguous", "ambiguous_choices", "reason")},
                verdict=(e.get("verdict") or {}).get("class"))
           for q, e in sorted(store.items()) if needs_review(e)]
    out["review"] = rev
    out["verdicts"] = dict(Counter(r["verdict"] or "pending" for r in rev))
    smp = [e for e in es if e.get("group") == "sample"]
    err = [e for e in smp if (e.get("verdict") or {}).get("class") == "key"]
    out["sample_key_error"] = {"n": len(smp), "key_errors": len(err),
                               "stem_issues": sum(1 for e in smp if (e.get("verdict") or {}).get("class") == "stem"),
                               "held": sum(1 for e in smp if needs_review(e) and (e.get("verdict") or {}).get("class") in (None, "hold"))}
    return out


def print_report(s: dict, stale_ids: list[str]) -> None:
    o = s["overall"]
    print(f"전체 {o['match']}/{o['n']} 일치 ({o['rate']}) · 모호 {o['ambiguous']}")
    for k, title in (("group", "묶음"), ("exam", "종목"), ("subject", "과목"), ("solver", "풀이자")):
        print(f"\n[{title}]")
        for kk, r in s[k].items():
            print(f"  {kk or '-':32s} {r['match']:>3}/{r['n']:<3} {r['rate']}  모호 {r['ambiguous']}")
    print(f"\n[불일치 · 모호 {len(s['review'])}] 판정 분포 {s['verdicts']}")
    for r in s["review"]:
        print(f"  {r['id']:18s} {r['group'] or '-':6s} 키 {r['key']} 풀이 {r['chosen'] or '-'} "
              f"({r['confidence']}){' 모호' + str(r['ambiguous_choices']) if r['ambiguous'] else ''} "
              f"→ {r['verdict'] or '미판정'} · {r['reason'][:70]}")
    se = s["sample_key_error"]
    print(f"\n표본 정답 키 오류: {se['key_errors']}/{se['n']} (발문 모호 {se['stem_issues']}, 미판정 · 보류 {se['held']})")
    if stale_ids:
        print(f"재검증 대상(기록 뒤 문항이 바뀜) {len(stale_ids)}: {', '.join(stale_ids)}")


# ── CLI ──────────────────────────────────────────────────────────────────

def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="문항 정답 블라인드 풀이 대조")
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("select")
    a.add_argument("--seed", type=int, default=20261211)
    a.add_argument("--sample", type=int, default=100)
    a.add_argument("--exam", choices=("text", "kmle", "usmle", "imaging"), default="text")
    a.add_argument("--out", required=True)
    a = sub.add_parser("dump")
    a.add_argument("--selection", required=True)
    a.add_argument("--out", required=True)
    a.add_argument("--batch", type=int, default=27)
    a.add_argument("--no-png", action="store_true")
    a = sub.add_parser("record")
    a.add_argument("--results", required=True, nargs="+")
    a.add_argument("--solver", required=True)
    a.add_argument("--selection")
    a = sub.add_parser("judge")
    a.add_argument("qid")
    a.add_argument("--cls", required=True, choices=list(VERDICTS))
    a.add_argument("--note", required=True)
    a.add_argument("--source", default="")
    a.add_argument("--fixed", action="store_true")
    a = sub.add_parser("report")
    a.add_argument("--json", action="store_true")
    a = sub.add_parser("pending")
    args = ap.parse_args(argv)

    if args.cmd == "select":
        exams = TEXT_EXAMS if args.exam == "text" else (args.exam,)
        bank = load_bank(exams)
        wrong, seen = history()
        sel = select(bank, wrong, seen, seed=args.seed, sample=args.sample, exams=exams)
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.out).write_text(json.dumps(sel, ensure_ascii=False, indent=1), encoding="utf-8")
        g = Counter((x["group"], x["exam"]) for x in sel["items"])
        print(f"선택 {len(sel['items'])}: {dict(g)} → {args.out}")
        return 0
    if args.cmd == "dump":
        sel = json.loads(Path(args.selection).read_text(encoding="utf-8"))
        files = dump(sel, Path(args.out), batch=args.batch, render_png=not args.no_png)
        print("\n".join(str(f) for f in files))
        return 0
    if args.cmd == "record":
        store = read_store()
        groups = {}
        if args.selection:
            sel = json.loads(Path(args.selection).read_text(encoding="utf-8"))
            groups = {x["id"]: x["group"] for x in sel["items"]}
        bank = load_bank(("kmle", "usmle", "imaging"))
        n = 0
        for f in args.results:
            res = json.loads(Path(f).read_text(encoding="utf-8"))
            res = res.get("answers", res) if isinstance(res, dict) else res
            before = len(store)
            record(res, bank, solver=args.solver, groups=groups, store=store)
            n += len(res)
        write_store(store)
        print(f"기록 {n}문항 → {STORE} (전체 {len(store)})")
        return 0
    if args.cmd == "judge":
        store = read_store()
        judge(store, args.qid, args.cls, note=args.note, source=args.source, fixed=args.fixed)
        write_store(store)
        print(f"{args.qid}: {VERDICTS[args.cls]}")
        return 0
    if args.cmd == "pending":
        print(json.dumps(pending_mismatches(), ensure_ascii=False, indent=1))
        return 0
    store = read_store()
    s = summarize(store)
    st = stale(store, load_bank(("kmle", "usmle", "imaging")))
    if args.json:
        s["stale"] = st
        print(json.dumps(s, ensure_ascii=False, indent=1))
    else:
        print_report(s, st)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
