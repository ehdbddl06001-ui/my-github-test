"""web_chunks.py — 큰 웹 번들(문항 · 정리본)을 조각 파일로 나눠 쓴다.

왜(2026-12-09): 첫 화면이 문항 · 정리본 번들 네 개(43 MB, gzip 9 MB)를 통째로 읽었다. 문항 하나만 새로 생겨도
파일 전체가 바뀌므로, 앱을 열 때마다 사실상 전부를 다시 받았고 달마다 4 MB 쯤 늘었다.
조각으로 나누면 바뀐 조각만 다시 받는다 — 문항은 만든 달(YYYY-MM)별, 정리본은 과(id 의 둘째 마디)별.
지난달 조각은 내용이 그대로라 파일도 그대로다.

산출물(전부 파생물 — 손으로 고치지 않는다):
  docs/q/<kind>-<key>.js   조각. 배열 번들은 `window.X = (window.X || []).concat([...])`,
                           객체 번들은 `window.X = Object.assign(window.X || {}, {...})`
  docs/q/manifest.js       `window.MEDKOS_BUNDLES = {kind: [[파일, 내용 해시], ...]}` — index.html 이 이 순서대로 읽는다.
                           주소에 해시(?h=)가 붙어 서비스워커가 조각을 「바뀌지 않는 파일」로 캐시한다(docs/sw.js).

내보내기 스크립트는 저마다 자기 kind 만 쓴다(한 스크립트만 따로 돌려도 다른 kind 의 목록은 그대로).
옛 통짜 파일(docs/questions_*.js · concepts.js)은 그 kind 의 조각을 쓴 뒤 지운다 — index.html 은 목록에 없는 kind 만
옛 파일로 읽으므로(PR 이 병합되고 첫 발행이 돌기 전까지) 어느 순간에도 한쪽은 있다.
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QDIR = ROOT / "docs" / "q"
MANIFEST = "manifest.js"
PREFIX = "window.MEDKOS_BUNDLES = "
# index.html 이 읽는 순서 — 정리본은 문항 뒤(변형 문제 덱이 원 문항을 찾는다)
ORDER = ("kmle", "usmle", "imaging", "concepts")
_KEY_OK = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]*$")


def month_key(rec: dict) -> str:
    """문항 조각 열쇠 — 만든 달. 날짜가 없는 옛 문항은 한 조각(undated)."""
    c = str(rec.get("created") or "")[:7]
    return c if re.fullmatch(r"\d{4}-\d{2}", c) else "undated"


def concept_key(cid: str) -> str:
    """정리본 조각 열쇠 — id 의 둘째 마디(cn.<과>.…). 형식이 다르면 한 조각(misc)."""
    parts = str(cid).split(".")
    return parts[1] if len(parts) > 2 and _KEY_OK.match(parts[1]) else "misc"


def _hash(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]


def read_manifest(qdir: Path = QDIR) -> dict:
    p = qdir / MANIFEST
    if not p.exists():
        return {}
    text = p.read_text(encoding="utf-8")
    i = text.find(PREFIX)
    if i < 0:
        return {}
    try:
        data = json.loads(text[i + len(PREFIX):].rstrip().rstrip(";"))
    except json.JSONDecodeError:
        return {}
    return data if isinstance(data, dict) else {}


def _write_manifest(data: dict, qdir: Path) -> None:
    ordered = {k: data[k] for k in ORDER if k in data}
    ordered.update({k: v for k, v in sorted(data.items()) if k not in ordered})
    (qdir / MANIFEST).write_text(
        "// 자동 생성 파일 — 수정하지 마세요. 조각 목록(파일, 내용 해시) — `pipelines/web_chunks.py`\n"
        + PREFIX + json.dumps(ordered, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8", newline="\n",
    )


def _write(kind: str, chunks: list[tuple[str, str]], qdir: Path, legacy: Path | None) -> list[list[str]]:
    """chunks: [(열쇠, 파일 내용)] 순서대로 쓰고 목록을 고친다. 바뀌지 않은 조각은 건드리지 않는다."""
    qdir.mkdir(parents=True, exist_ok=True)
    entries, keep = [], set()
    for key, text in chunks:
        if not _KEY_OK.match(key):
            raise ValueError(f"조각 열쇠가 파일 이름으로 쓸 수 없다: {key!r}")
        name = f"{kind}-{key}.js"
        p = qdir / name
        if not p.exists() or p.read_text(encoding="utf-8") != text:
            p.write_text(text, encoding="utf-8", newline="\n")
        keep.add(name)
        entries.append([f"q/{name}", _hash(text)])
    for p in qdir.glob(f"{kind}-*.js"):          # 없어진 조각(달 · 과)은 지운다
        if p.name not in keep:
            p.unlink()
    data = read_manifest(qdir)
    data[kind] = entries
    _write_manifest(data, qdir)
    if legacy is not None and legacy.exists():   # 옛 통짜 파일 — 조각을 다 쓴 뒤에만 지운다
        legacy.unlink()
    return entries


def _header(source: str, script: str) -> str:
    return ("// 자동 생성 파일 — 수정하지 마세요.\n"
            f"// 원본: {source}  →  `python pipelines/{script}`로 재생성\n")


def write_array(kind: str, global_name: str, records: list[dict], *, source: str, script: str,
                qdir: Path = QDIR, legacy: Path | None = None) -> list[list[str]]:
    """배열 번들을 달별 조각으로. 달은 처음 나온 순서, 달 안의 순서는 그대로 — 조각을 이어 붙이면 달끼리 모인 원래 목록."""
    groups: dict[str, list[dict]] = {}
    for r in records:
        groups.setdefault(month_key(r), []).append(r)
    chunks = [(k, _header(source, script)
               + f"window.{global_name} = (window.{global_name} || []).concat("
               + json.dumps(v, ensure_ascii=False, indent=1) + ");\n") for k, v in groups.items()]
    return _write(kind, chunks, qdir, legacy)


def write_object(kind: str, global_name: str, data: dict, *, source: str, script: str,
                 qdir: Path = QDIR, legacy: Path | None = None) -> list[list[str]]:
    """객체 번들({id: …})을 과별 조각으로. 조각은 처음 나온 순서, 조각 안의 열쇠 순서는 그대로."""
    groups: dict[str, dict] = {}
    for cid, v in data.items():
        groups.setdefault(concept_key(cid), {})[cid] = v
    chunks = [(k, _header(source, script)
               + f"window.{global_name} = Object.assign(window.{global_name} || {{}}, "
               + json.dumps(v, ensure_ascii=False, indent=1) + ");\n") for k, v in groups.items()]
    return _write(kind, chunks, qdir, legacy)


def read_chunks(kind: str, qdir: Path = QDIR) -> str:
    """그 kind 의 조각을 목록 순서대로 이어 붙인 글(시험 · 점검용)."""
    return "".join((qdir.parent / f).read_text(encoding="utf-8") for f, _ in read_manifest(qdir).get(kind, []))


def summary(kind: str, qdir: Path = QDIR) -> str:
    n = len(read_manifest(qdir).get(kind, []))
    return f"docs/q/{kind}-*.js (조각 {n}개)"
