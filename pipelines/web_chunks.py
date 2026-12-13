"""web_chunks.py — 큰 웹 번들(문항 · 정리본)을 「머리」와 「몸」 조각으로 나눠 쓴다.

왜(2026-12-09): 첫 화면이 문항 · 정리본 번들 네 개(43 MB, gzip 9 MB)를 통째로 읽었다. 그래서 달별 · 과별 조각으로 나눴다.
왜 더(2026-12-11 「UI-C」): 조각으로 나눠도 앱을 켤 때마다 44 MB 의 JS 를 다 읽고 파싱해야 첫 화면이 떴다(문항 3,500 · 정리본 290,
하루 32문항씩 → 한 달 10 MB씩 는다). 첫 화면(오늘의 학습 · 종목 · 과목 · 복습 예정 · 분석)이 쓰는 것은 문항의 머리 정보뿐이고
발문 · 보기 · 해설 · 그림은 그 문항을 그릴 때만 필요하다 → 머리(문항당 수백 바이트)만 첫 화면에 싣고 몸은 필요할 때 받는다
(docs/bundles.js · 머리 2 MB 안팎).

산출물(전부 파생물 — 손으로 고치지 않는다):
  docs/q/<kind>-h-<달 | 과>.js   머리 조각. 배열 번들은 `window.X = (window.X || []).concat([...])`,
                                 객체 번들은 `window.X = Object.assign(window.X || {}, {...})` — 예전 조각과 같은 꼴이고 레코드에서
                                 큰 필드(BODY_FIELDS)만 뺐다. 레코드마다 `_b` = 몸 열쇠("kmle/2026-0134").
                                 문항은 만든 달별(지난달 머리는 그대로), 정리본은 과별(id 둘째 마디).
  docs/q/<kind>-b-<열쇠>.js     몸 조각 `MEDKOS_BODY("<kind>/<열쇠>", "<전역 이름>", {id: {큰 필드…}})` — 머리 객체에 덧입힌다.
                                 문항은 id 번호 16개씩(kmle-2026-2149 → 2026-0134: 새 문항은 마지막 묶음만 바꾼다),
                                 정리본은 과 + 질환(id 둘째 · 셋째 마디 — 「같은 질환」 정리본끼리 한 조각).
  docs/q/manifest.js            `window.MEDKOS_LAZY_BUNDLES = {kind: {head: [[파일, 해시, 바이트]…], body: {열쇠: [파일, 해시, 바이트]}}}`
                                 + 옛 앱용 `window.MEDKOS_BUNDLES`(kind → 머리 + 몸 전부의 목록 — 옛 index.html 은 그것을 순서대로
                                 다 읽어 예전처럼 통째로 쓴다) + 옛 앱에서 몸을 덧입히는 대체 `MEDKOS_BODY`.
                                 주소에 해시(?h=)가 붙어 서비스워커가 조각을 「바뀌지 않는 파일」로 캐시한다(docs/sw.js).

중복 필드: 해설은 `explanationItems`(항목별 상자)가 있으면 앱 · 필기장이 그것만 그린다 — 그때는 `explanationText` 를 싣지 않는다
(같은 해설이 두 번 실려 kmle 조각의 13 %, 영상 35 % 였다). 항목이 없을 때만 글 해설을 싣는다. 파이썬 쪽(load_records)은 그대로다.

내보내기 스크립트는 저마다 자기 kind 만 쓴다(한 스크립트만 따로 돌려도 다른 kind 의 목록은 그대로).
옛 통짜 파일(docs/questions_*.js · concepts.js)은 그 kind 의 조각을 쓴 뒤 지운다 — index.html 은 목록에 없는 kind 만
옛 파일로 읽으므로 어느 순간에도 한쪽은 있다. 같은 입력이면 같은 바이트다(결정론 — 루틴이 하루 여러 번 다시 만든다).
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QDIR = ROOT / "docs" / "q"
MANIFEST = "manifest.js"
PREFIX = "window.MEDKOS_BUNDLES = "              # 옛 목록(2026-12-09 꼴) — 읽기만(바꿔 쓸 때 새 꼴로)
LAZY_PREFIX = "window.MEDKOS_LAZY_BUNDLES = "
# index.html 이 읽는 순서 — 정리본은 문항 뒤(변형 문제 덱이 원 문항을 찾는다)
ORDER = ("kmle", "usmle", "imaging", "concepts")
_KEY_OK = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]*$")
BLOCK = 16                                       # 문항 몸 한 조각의 id 개수

# 몸으로 가는 필드 — 문항을 그릴 때 · 채점 뒤에만 읽는다(docs/app.js renderQuestion · renderExplanation, learn.js 오답 화면,
# ink.js 필기장). 여기 없는 필드는 머리에 남는다 — 새 필드가 생겨도 첫 화면 쪽 코드가 조용히 못 보는 일이 없게 「빼는 목록」으로 둔다.
QUESTION_BODY = frozenset({
    "vignette", "options", "explanationItems", "explanationText", "explanation", "design", "figureSvg", "figureImg",
    "distractors", "labs", "vitals", "appendix", "attribution", "source", "type", "subtopic", "setSubject", "run_id",
})
# 머리에 남기는 몸 필드의 조각 — 약점 칸 가중(design.target · app.js weakScore · kmleMeta)과 사진 유무(figureImg.src · hasFigure)
HEAD_PARTS = {"design": ("target",), "figureImg": ("src",)}
CONCEPT_BODY = frozenset({
    "crossTransfer", "supportsByTopic", "mathLenses",
    "sections", "geo", "slots", "sources", "steps", "pitfalls", "tables", "criteria", "summary", "issues",
    "diagramNotes", "figures", "examPoints", "checklists", "variants",
})
# 정리본 머리의 변형 — 덱 · 복습 고르기(app.js VARIANT · learn.js pickRetest)가 쓰는 것만, 보기는 개수(n)만
VARIANT_HEAD = ("id", "of", "answer", "flip")
_QID = re.compile(r"^[A-Za-z]+-(\d{4})-(\d+)$")


def month_key(rec: dict) -> str:
    """문항 머리 조각 열쇠 — 만든 달. 날짜가 없는 옛 문항은 한 조각(undated)."""
    c = str(rec.get("created") or "")[:7]
    return c if re.fullmatch(r"\d{4}-\d{2}", c) else "undated"


def concept_key(cid: str) -> str:
    """정리본 머리 조각 열쇠 — id 의 둘째 마디(cn.<과>.…). 형식이 다르면 한 조각(misc)."""
    parts = str(cid).split(".")
    return parts[1] if len(parts) > 2 and _KEY_OK.match(parts[1]) else "misc"


def _h(text: str, n: int = 10) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:n]


def question_body_key(qid: str) -> str:
    """문항 몸 조각 열쇠 — id 번호 BLOCK 개씩(kmle-2026-2149 → 2026-0134). 꼴이 다르면 id 해시로 16 묶음."""
    m = _QID.match(str(qid))
    if m:
        return f"{m.group(1)}-{int(m.group(2)) // BLOCK:04d}"
    return "x" + _h(str(qid), 1)


def concept_body_key(cid: str) -> str:
    """정리본 몸 조각 열쇠 — 과 + 질환(cn.<과>.<질환>.…). 꼴이 다르면 과(또는 misc)."""
    parts = str(cid).split(".")
    if len(parts) > 3:
        k = re.sub(r"[^A-Za-z0-9_-]", "_", f"{parts[1]}_{parts[2]}")
        if _KEY_OK.match(k) and len(k) <= 80:
            return k
    return concept_key(cid)


def split_question(rec: dict) -> tuple[dict, dict]:
    """문항 하나 → (머리, 몸). 몸이 비면 머리만."""
    head, body = {}, {}
    for k, v in rec.items():
        (body if k in QUESTION_BODY else head)[k] = v
    if body.get("explanationItems"):              # 항목 해설이 있으면 앱은 글 해설을 쓰지 않는다
        body.pop("explanationText", None)
    for k, keep in HEAD_PARTS.items():
        v = rec.get(k)
        if isinstance(v, dict):
            part = {f: v[f] for f in keep if v.get(f)}
            if part:
                head[k] = part
    return head, body


def split_concept(rec: dict) -> tuple[dict, dict]:
    """정리본 하나 → (머리, 몸). 변형은 머리에 고르기용 요약(id · of · answer · flip · 보기 수 n)만."""
    head, body = {}, {}
    for k, v in rec.items():
        (body if k in CONCEPT_BODY else head)[k] = v
    vs = rec.get("variants")
    if isinstance(vs, list):
        hv = []
        for v in vs:
            if not isinstance(v, dict):
                continue
            x = {f: v[f] for f in VARIANT_HEAD if f in v}
            x["n"] = len(v.get("options") or [])
            hv.append(x)
        head["variants"] = hv
    return head, body


def _dump(x) -> str:
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"))


def _rows(items) -> str:
    """한 레코드에 한 줄 — 문항 하나가 바뀌면 커밋 차이도 그 줄만."""
    return ",\n".join(items)


def _empty_kind() -> dict:
    return {"head": [], "body": {}}


def read_manifest(qdir: Path = QDIR) -> dict:
    """{kind: {"head": [[파일, 해시(, 바이트)]…], "body": {열쇠: [파일, 해시(, 바이트)]}}}. 옛 꼴(2026-12-09)은 머리만 있는 것으로 읽는다."""
    p = qdir / MANIFEST
    if not p.exists():
        return {}
    text = p.read_text(encoding="utf-8")
    i = text.find(LAZY_PREFIX)
    if i >= 0:
        j = text.find(";\n", i)
        try:
            data = json.loads(text[i + len(LAZY_PREFIX):j if j > 0 else None])
        except json.JSONDecodeError:
            return {}
        return {k: v for k, v in data.items() if isinstance(v, dict)} if isinstance(data, dict) else {}
    i = text.find(PREFIX)
    if i < 0:
        return {}
    try:
        data = json.loads(text[i + len(PREFIX):].rstrip().rstrip(";"))
    except json.JSONDecodeError:
        return {}
    return {k: {"head": v, "body": {}} for k, v in data.items() if isinstance(v, list)} if isinstance(data, dict) else {}


# 옛 index.html(2026-12-09 꼴)은 MEDKOS_BUNDLES[kind] 를 순서대로 다 읽는다 — 머리 다음 몸. 몸 조각은 MEDKOS_BODY 를 부르는데,
# 옛 앱에는 docs/bundles.js 가 없으므로 아래 대체 함수가 머리 객체에 몸을 덧입힌다(새 앱은 bundles.js 가 먼저 정의해 이것을 건너뛴다).
_COMPAT = """window.MEDKOS_BUNDLES = (function (L) {
  var o = {};
  Object.keys(L).forEach(function (k) {
    var e = L[k];
    o[k] = (e.head || []).concat(Object.keys(e.body || {}).map(function (b) { return e.body[b]; }));
  });
  return o;
})(window.MEDKOS_LAZY_BUNDLES);
window.MEDKOS_BODY = window.MEDKOS_BODY || function (key, g, d) {
  var T = window[g], m = T, ix = window.MEDKOS_BODY_IX || (window.MEDKOS_BODY_IX = {});
  if (!T) return;
  if (Array.isArray(T)) {
    m = ix[g];
    if (!m || m.n !== T.length) { m = { n: T.length, x: {} }; T.forEach(function (q) { if (q && q.id) m.x[q.id] = q; }); ix[g] = m; }
    m = m.x;
  }
  Object.keys(d).forEach(function (id) { var o = m[id]; if (o) Object.keys(d[id]).forEach(function (f) { o[f] = d[id][f]; }); });
};
"""


def _manifest_json(ordered: dict) -> str:
    """한 조각에 한 줄 — 목록이 바뀌어도 커밋 차이는 바뀐 조각의 줄만."""
    kinds = []
    for k, e in ordered.items():
        head = ",\n".join(_dump(x) for x in e.get("head", []))
        body = ",\n".join(f"{_dump(b)}:{_dump(x)}" for b, x in (e.get("body") or {}).items())
        kinds.append(f'{_dump(k)}:{{"head":[\n{head}\n],"body":{{\n{body}\n}}}}')
    return "{\n" + ",\n".join(kinds) + "\n}"


def _write_manifest(data: dict, qdir: Path) -> None:
    ordered = {k: data[k] for k in ORDER if k in data}
    ordered.update({k: v for k, v in sorted(data.items()) if k not in ordered})
    (qdir / MANIFEST).write_text(
        "// 자동 생성 파일 — 수정하지 마세요. 조각 목록(파일, 내용 해시, 바이트) — `pipelines/web_chunks.py`\n"
        "// 새 앱(docs/bundles.js): 머리(head)만 첫 화면에 싣고 몸(body)은 그 문항 · 정리본을 열 때 받는다.\n"
        + LAZY_PREFIX + _manifest_json(ordered) + ";\n" + _COMPAT,
        encoding="utf-8", newline="\n",
    )


def _put(qdir: Path, name: str, text: str) -> list:
    if not _KEY_OK.match(name[:-3]):
        raise ValueError(f"조각 이름을 파일 이름으로 쓸 수 없다: {name!r}")
    p = qdir / name
    if not p.exists() or p.read_text(encoding="utf-8") != text:
        p.write_text(text, encoding="utf-8", newline="\n")
    return [f"q/{name}", _h(text), len(text.encode("utf-8"))]


def _write(kind: str, heads: list[tuple[str, str]], bodies: list[tuple[str, str]], qdir: Path,
           legacy: Path | None) -> dict:
    """heads · bodies: [(열쇠, 파일 내용)] 순서대로 쓰고 목록을 고친다. 바뀌지 않은 조각은 건드리지 않는다."""
    for key, _ in heads + bodies:
        if not _KEY_OK.match(key):
            raise ValueError(f"조각 열쇠가 파일 이름으로 쓸 수 없다: {key!r}")
    qdir.mkdir(parents=True, exist_ok=True)
    entry, keep = _empty_kind(), set()
    for key, text in heads:
        name = f"{kind}-h-{key}.js"
        entry["head"].append(_put(qdir, name, text))
        keep.add(name)
    for key, text in sorted(bodies):
        name = f"{kind}-b-{key}.js"
        entry["body"][f"{kind}/{key}"] = _put(qdir, name, text)
        keep.add(name)
    for p in qdir.glob(f"{kind}-*.js"):          # 없어진 조각(옛 달 조각 · 빈 묶음)은 지운다
        if p.name not in keep:
            p.unlink()
    data = read_manifest(qdir)
    data[kind] = entry
    _write_manifest(data, qdir)
    if legacy is not None and legacy.exists():   # 옛 통짜 파일 — 조각을 다 쓴 뒤에만 지운다
        legacy.unlink()
    return entry


def _header(source: str, script: str) -> str:
    return ("// 자동 생성 파일 — 수정하지 마세요.\n"
            f"// 원본: {source}  →  `python pipelines/{script}`로 재생성\n")


def _body_text(kind: str, key: str, global_name: str, items: list[tuple[str, dict]], source: str, script: str) -> str:
    return (_header(source, script)
            + f'MEDKOS_BODY("{kind}/{key}", "{global_name}", {{\n'
            + _rows(f"{_dump(i)}:{_dump(b)}" for i, b in items) + "\n});\n")


def write_array(kind: str, global_name: str, records: list[dict], *, source: str, script: str,
                qdir: Path = QDIR, legacy: Path | None = None) -> dict:
    """문항 배열 → 달별 머리 조각 + id 묶음별 몸 조각. 머리를 달 순서대로 이어 붙이면 달끼리 모인 원래 목록."""
    months: dict[str, list[str]] = {}
    blocks: dict[str, list[tuple[str, dict]]] = {}
    for r in records:
        head, body = split_question(r)
        if body and r.get("id"):
            key = question_body_key(r["id"])
            head["_b"] = f"{kind}/{key}"
            blocks.setdefault(key, []).append((str(r["id"]), body))
        elif body:                                # id 가 없으면 덧입힐 곳이 없다 — 통째로 머리에
            head = r
        months.setdefault(month_key(r), []).append(_dump(head))
    heads = [(k, _header(source, script)
              + f"window.{global_name} = (window.{global_name} || []).concat([\n" + _rows(v) + "\n]);\n")
             for k, v in months.items()]
    bodies = [(k, _body_text(kind, k, global_name, v, source, script)) for k, v in blocks.items()]
    return _write(kind, heads, bodies, qdir, legacy)


def write_object(kind: str, global_name: str, data: dict, *, source: str, script: str,
                 qdir: Path = QDIR, legacy: Path | None = None) -> dict:
    """정리본 객체({id: …}) → 과별 머리 조각 + 과 · 질환별 몸 조각. 조각 안의 열쇠 순서는 그대로."""
    groups: dict[str, list[str]] = {}
    blocks: dict[str, list[tuple[str, dict]]] = {}
    for cid, v in data.items():
        head, body = split_concept(v) if isinstance(v, dict) else (v, {})
        if body and not cid:
            head, body = v, {}
        if body:
            key = concept_body_key(cid)
            head["_b"] = f"{kind}/{key}"
            blocks.setdefault(key, []).append((str(cid), body))
        groups.setdefault(concept_key(cid), []).append(f"{_dump(str(cid))}:{_dump(head)}")
    heads = [(k, _header(source, script)
              + f"window.{global_name} = Object.assign(window.{global_name} || {{}}, {{\n" + _rows(v) + "\n});\n")
             for k, v in groups.items()]
    bodies = [(k, _body_text(kind, k, global_name, v, source, script)) for k, v in blocks.items()]
    return _write(kind, heads, bodies, qdir, legacy)


def files_of(kind: str, qdir: Path = QDIR) -> list[str]:
    """그 kind 의 조각 파일(머리 다음 몸 — 옛 앱이 읽는 순서)."""
    e = read_manifest(qdir).get(kind) or _empty_kind()
    return [f for f, *_ in e.get("head", [])] + [v[0] for v in (e.get("body") or {}).values()]


def read_chunks(kind: str, qdir: Path = QDIR, *, heads_only: bool = False) -> str:
    """그 kind 의 조각을 목록 순서대로 이어 붙인 글(시험 · 점검용). 몸까지 읽으려면 목록(manifest.js)의 MEDKOS_BODY 가 먼저 있어야 한다."""
    e = read_manifest(qdir).get(kind) or _empty_kind()
    files = [f for f, *_ in e.get("head", [])] if heads_only else files_of(kind, qdir)
    return "".join((qdir.parent / f).read_text(encoding="utf-8") for f in files)


def summary(kind: str, qdir: Path = QDIR) -> str:
    e = read_manifest(qdir).get(kind) or _empty_kind()
    hb = sum(x[2] for x in e["head"] if len(x) > 2)
    bb = sum(x[2] for x in e["body"].values() if len(x) > 2)
    return (f"docs/q/{kind}-*.js (머리 {len(e['head'])}개 {hb / 1e6:.2f} MB · "
            f"몸 {len(e['body'])}개 {bb / 1e6:.1f} MB)")
