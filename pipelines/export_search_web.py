"""
export_search_web.py — content/ 전체를 홈페이지 통합검색·대시보드용 JS 번들로 내보낸다.

GitHub Pages 는 정적이라 SQLite 를 직접 못 쓴다. 그래서 CLI(search.py)는 SQLite FTS5 를
직접 조회하고, 웹은 이 스크립트가 만든 색인 번들을 브라우저에서 검색한다. 둘 다 원본은
content/**/*.md 하나다(대칭: export_usmle_web.py / export_papers_web.py).

산출물:
  docs/search-index.js    — window.MEDKOS_INDEX(통합검색 · 전문 포함)
  docs/whatsnew-index.js  — window.MEDKOS_WHATSNEW(새 자료 화면 전용 경량 메타 — 본문/snippet 제외)
  각 doc: id, type, unit, topic, subtopic, tags[], source, confidence, date, path, text(검색용)
  unit — 늘 빈 값(해부학 회차 표시에 쓰던 칸 — 2026-11-15 해부학 삭제 뒤 화면 코드와의 약속으로만 남긴다).

사용: python pipelines/export_search_web.py
"""
from __future__ import annotations

import hashlib
import json
import unicodedata
import re
from datetime import date, timedelta, timezone, datetime
from pathlib import Path

from frontmatter import Doc, load

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
OUT = ROOT / "docs" / "search-index.js"
WHATSNEW_OUT = ROOT / "docs" / "whatsnew-index.js"

REPO = "ehdbddl06001-ui/my-github-test"
BRANCH = "main"
SNIPPET_LEN = 240


def _strip_md(text: str) -> str:
    """검색·미리보기용으로 마크다운 장식을 대충 걷어낸다."""
    text = re.sub(r"[#>*`|_-]+", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def _title(d: Doc) -> str:
    for key in ("subtopic", "title"):
        value = str(d.meta.get(key) or "").strip()
        if value:
            return value
    heading = re.search(r"^#[ \t]+(\S[^\n]*)", d.body, re.M)
    if not heading and d.type == "paper":
        heading = re.search(r"^##[ \t]+Title[ \t]*\n\s*([^#\s][^\n]*)", d.body, re.M | re.I)
    return heading[1].strip() if heading else ""


def doc_hash(d: Doc) -> str:
    normalized = "\n".join(line.rstrip() for line in d.body.strip().splitlines())
    data = json.dumps([d.meta, normalized], default=str, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(unicodedata.normalize("NFC", data).encode()).hexdigest()[:8]


def build_record(d: Doc) -> dict:
    m = d.meta
    if d.is_question:
        # 문제형은 stem + 보기 + 해설을 검색 텍스트로(정답 자체는 넣지 않는다).
        body = "\n".join(filter(None, [
            m.get("stem", ""),
            " ".join(str(c) for c in m.get("choices", []) or []),
            m.get("explanation", ""),
        ]))
    else:
        body = d.body
    clean = _strip_md(body)
    subtopic = _title(d)
    return {
        "id": d.id,
        "type": d.type,
        "unit": "",
        "updated": str(m.get("updated") or m.get("updated_at") or m.get("date") or "")[:10],
        "hash": doc_hash(d),
        "topic": m.get("topic", "") or "",
        "subtopic": subtopic,
        "tags": [str(t) for t in (m.get("tags", []) or [])],
        "source": m.get("source", "") or "",
        "confidence": m.get("confidence", "") or "",
        "date": str(m.get("date", "") or ""),
        "path": d.path.relative_to(ROOT).as_posix(),   # Windows 에서도 슬래시 — 검색 결과의 GitHub 링크가 이 경로로 만들어진다
        "snippet": clean[:SNIPPET_LEN],
        # 검색 대상 텍스트(제목+주제+태그+본문). 소문자는 브라우저에서 처리.
        "text": " ".join(filter(None, [
            m.get("topic", ""), subtopic, m.get("condition", ""),
            " ".join(str(t) for t in (m.get("tags", []) or [])),
            m.get("source", ""), clean,
        ])),
    }


def build_whatsnew_record(rec: dict) -> dict:
    """새 자료 화면(whatsnew.html) 전용 경량 레코드 — 검색 본문(text · snippet 등)을 뺀 메타와 변경 지문."""
    return {k: rec[k] for k in ("id", "type", "date", "updated", "hash", "topic", "subtopic", "tags", "path")}


def pipeline_health(docs, today: date) -> dict:
    first, last = (today - timedelta(days=6)).isoformat(), today.isoformat()
    out = {}
    for kind in ("kmle", "usmle", "imaging", "paper", "concept", "structbio", "reasoning"):
        dates = [row["date"] for row in docs if row["type"] == kind and row["date"] and row["date"] <= last]
        out[kind] = {"latest": max(dates, default=""), "last7": sum(t >= first for t in dates)}
    return out


def build_stats(docs: list[dict]) -> dict:
    by_type: dict[str, int] = {}
    by_topic: dict[str, int] = {}
    by_conf: dict[str, int] = {}
    for d in docs:
        by_type[d["type"]] = by_type.get(d["type"], 0) + 1
        if d["topic"]:
            by_topic[d["topic"]] = by_topic.get(d["topic"], 0) + 1
        c = d["confidence"] or "?"
        by_conf[c] = by_conf.get(c, 0) + 1
    tags = {t for d in docs for t in d["tags"]}
    return {
        "total": len(docs),
        "byType": by_type,
        "byTopic": dict(sorted(by_topic.items(), key=lambda kv: (-kv[1], kv[0]))),
        "byConfidence": by_conf,
        "tagCount": len(tags),
    }


def load_records() -> list[dict]:
    records = []
    for p in sorted(CONTENT_DIR.rglob("*.md")):
        d = load(p)
        if d.errors:
            print(f"[SKIP] {p.name}: {d.errors}")
            continue
        records.append(build_record(d))
    # 최신순
    records.sort(key=lambda r: (r["date"], r["id"]), reverse=True)
    return records


def check_paper_ids(papers, constellation, search, news) -> int:
    """논문 수와 ID를 함께 검사한다. 누락과 중복이 상쇄되는 경우도 막는다."""
    ids = sorted(p["id"] for p in papers)
    if len(set(ids)) != len(ids):
        raise ValueError("papers.js 논문 ID 중복")
    for label, rows, key in (("성좌", constellation["nodes"], "kind"),
                             ("검색", search["docs"], "type"), ("새 자료", news["docs"], "type")):
        actual = sorted(r["id"] for r in rows if r[key] == "paper")
        if actual != ids:
            raise ValueError(f"{label} 논문 불일치 {len(actual)}/{len(ids)} · {sorted(set(actual)^set(ids))[:5]}")
    return len(ids)


def check_paper_bundles(directory=OUT.parent):
    def read(file, key):
        js = (directory / file).read_text(encoding="utf-8")
        return json.loads(js.split("window." + key + " = ", 1)[1].strip().removesuffix(";"))

    return check_paper_ids(read("papers.js", "PAPERS"), read("constellation.js", "MEDKOS_CONSTELLATION"),
                           read("search-index.js", "MEDKOS_INDEX"), read("whatsnew-index.js", "MEDKOS_WHATSNEW"))


def main() -> int:
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--check-papers", action="store_true", help="웹 번들 네 곳의 논문 ID만 비교")
    if parser.parse_args().check_papers:
        print(f"논문 ID 일치 · {check_paper_bundles()}편")
        return 0
    docs = load_records()
    payload = {
        "generated": datetime.now(timezone(timedelta(hours=9))).date().isoformat(),
        "repo": REPO,
        "branch": BRANCH,
        "stats": build_stats(docs),
        "docs": docs,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        "// 자동 생성 파일 — 수정하지 마세요.\n"
        "// 원본: content/**/*.md  →  `python pipelines/export_search_web.py`로 재생성\n"
        "window.MEDKOS_INDEX = " + json.dumps(payload, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    wn_payload = {
        "pipelineHealth": pipeline_health(docs, date.fromisoformat(payload["generated"])),
        "generated": payload["generated"],
        "repo": REPO,
        "branch": BRANCH,
        "docs": [build_whatsnew_record(r) for r in docs if r["date"]],
    }
    WHATSNEW_OUT.write_text(
        "// 자동 생성 파일 — 수정하지 마세요.\n"
        "// 원본: content/**/*.md  →  `python pipelines/export_search_web.py`로 재생성\n"
        "window.MEDKOS_WHATSNEW = " + json.dumps(wn_payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    st = payload["stats"]
    print(f"생성: {OUT.relative_to(ROOT)} ({st['total']}개 문서) + {WHATSNEW_OUT.relative_to(ROOT)} ({len(wn_payload['docs'])}개)  "
          + ", ".join(f"{k}:{v}" for k, v in sorted(st["byType"].items())))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
