"""export_concepts_web.py — content/concepts/**/*.md 를 웹 앱의 오답 뒤 학습 흐름용 번들로 내보낸다.

산출물: window.MEDKOS_CONCEPTS = {개념 id: 정리본} — 과별 조각 docs/q/concepts-<과>.js + 목록 docs/q/manifest.js
  (2026-12-09 web_chunks.py — 옛 통짜 파일 docs/concepts.js 는 조각을 쓴 뒤 지운다)
  · 본문은 Markdown → HTML 을 여기서 허용 태그만 남겨 정화한다(concepts.sanitize). 앱이 한 번 더 정화한다.
  · 도식은 SVG 문자열이 아니라 **배치(geometry)** 로 싣는다 — 앱이 createElementNS·textContent 로 그려
    콘텐츠 글자가 마크업으로 해석될 길이 없고, 사례 경로·선택한 오답의 갈림 지점을 그 자리에서 표시한다.
  · 글 대체본(steps)도 같은 그래프에서 만든다 — 도식이 안 그려져도 학습이 끊기지 않는다.
  · 변형 문제는 이 번들에만 있다 — 일반 덱(questions*.js)에 섞이지 않는다(지연된 적용 확인 전용).

MedKOS 원칙: Markdown 이 원본, 이 번들은 파생물이다. publish.py 가 자동 실행한다.
사용: python pipelines/export_concepts_web.py
"""
from __future__ import annotations

import hashlib
import html
import json
import re
import sys
from pathlib import Path

import decision_diagram as dd
import note_parts as parts
import outline as ol
from concept_links import ConceptLinks, link_values, read_related
from concepts import LETTERS, linked_questions, load_concepts, load_questions, render_cites, root_supports, safe_url

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "concepts.js"


def _source(s: dict) -> dict:
    url = safe_url(s.get("url")) or (f"https://doi.org/{s['doi']}" if s.get("doi") else "") \
        or (f"https://pubmed.ncbi.nlm.nih.gov/{s['pmid']}/" if s.get("pmid") else "")
    return {k: str(s.get(k, "") or "") for k in ("id", "org", "title", "kind", "citation", "checked", "doi", "pmid", "verified")} | {
        "year": str(s.get("year", "") or ""), "checkedAt": str(s.get("checked_at", "") or ""), "url": safe_url(url)}


# 변형 문제의 보기 순서(2026-12-11). 변형 423개의 정답 자리가 ① 22 · ② 32 · ③ 29 · ④ 10 · ⑤ 5 % 로 쏠려 있었다 —
# 「④ · ⑤ 는 잘 안 나온다」가 답의 단서가 된다(2026-11-10 점검 때 남겨 둔 것). 원고는 그대로 두고 **번들을 만들 때** 섞는다:
# 변형 id 가 씨앗이라 같은 변형은 늘 같은 순서이고, 앱의 두 길(변형 덱 · 정리본 안의 변형 풀기)이 같은 번들을 읽어 같은 순서를 본다.
# 글이 보기 자리를 가리키는 변형(「(B)는 …」 · 「4번」 · 「위 보기 모두」)은 섞지 않는다 — 가리키는 번호가 어긋난다.
POSITION_REF = re.compile(
    r"[①②③④⑤]|\([A-Ea-e]\)|[1-5]\s*번|보기\s*[A-E1-5]\b|[A-E]\s*와\s*[A-E]\b|\b[A-E]\s*[,·]\s*[A-E]\b"
    r"|위\s*(?:의\s*)?(?:보기|항목)|모두\s*(?:해당|옳|맞)|all of the above|none of the above|both [A-E]\b", re.I)


def variant_order(vid: str, texts: list[str], n: int) -> list[int]:
    """보여 줄 순서(원래 자리의 목록). 자리를 가리키는 글이 있거나 보기가 둘 미만이면 그대로."""
    order = list(range(n))
    if n < 2 or any(POSITION_REF.search(t or "") for t in texts):
        return order
    seed = hashlib.sha256(vid.encode("utf-8")).digest()
    for i in range(n - 1, 0, -1):                       # Fisher–Yates — 씨앗 바이트를 차례로 쓴다(파이썬 판과 무관하게 같은 결과)
        j = int.from_bytes(seed[(n - 1 - i) * 4:(n - i) * 4], "big") % (i + 1)
        order[i], order[j] = order[j], order[i]
    return order


def _variant(cid: str, v: dict) -> dict:
    ans = str(v.get("answer", "A")).strip().upper()[:1]
    opts = [str(o) for o in v.get("choices") or []]
    clean = [o[3:].strip() if len(o) > 2 and o[0] in LETTERS and o[1] in ".)" else o for o in opts]
    answer = LETTERS.index(ans) + 1 if ans in LETTERS else 1
    vid = f"{cid}#{v.get('id')}"
    order = variant_order(vid, [str(v.get(k, "") or "") for k in ("stem", "explanation", "changed", "context")] + clean, len(clean))
    if 1 <= answer <= len(clean):
        clean, answer = [clean[i] for i in order], order.index(answer - 1) + 1
    return {"id": vid, "context": str(v.get("context", "") or ""), "stem": str(v.get("stem", "")),
            "options": clean, "answer": answer,
            "explanation": str(v.get("explanation", "") or ""),
            "of": str(v.get("of", "") or ""), "changed": str(v.get("changed", "") or ""), "flip": bool(v.get("flip"))}


def _figure(f: dict) -> dict | None:
    """그림(2026-09-27). 파일은 docs/ 아래 상대경로만 — 앱이 그대로 img src 로 쓴다(외부 주소 없음)."""
    file = str(f.get("file", "") or "")
    if not file.startswith("docs/assets/figures/") or ".." in file:
        return None
    url = safe_url(f.get("url"))
    doi = str(f.get("doi", "") or "")
    return {"id": str(f.get("id", "")), "src": file[len("docs/"):], "kind": str(f.get("kind", "")), "at": str(f.get("at", "")),
            "shows": str(f.get("shows", "")), "look": [str(x) for x in f.get("look_for") or []],
            "label": str(f.get("label", "")), "basis": str(f.get("label_basis", "")), "reference": str(f.get("reference", "")),
            "paper": str(f.get("paper", "")), "doiUrl": f"https://doi.org/{doi}" if re.fullmatch(r"10\.\S+", doi) else "",
            "citedBy": f.get("paper_cited_by"), "credit": str(f.get("credit", "")), "license": str(f.get("license", "")), "url": url,
            "marked": str(f.get("marked", "") or "")}


def _web(s, c: dict) -> str:
    """표 칸·혼동 항목 글 → escape · **굵게** · 근거 번호(<sup>). 앱이 한 번 더 허용 태그만 남긴다."""
    return render_cites(re.sub(r"\*\*(.+?)\*\*", lambda m: f"<b>{m.group(1)}</b>", html.escape(str(s or ""), quote=False)), c, "web")


def blocking(errs: list[str]) -> list[str]:
    """[WARN] 이 아닌 것만 — concepts.py 의 CLI 와 같은 기준이다.

    2026-09-23 실측: 해리슨 대조 없음 [WARN](클라우드 루틴은 드라이브를 못 읽어 정상적으로 남는다)을
    오류로 세어 exit 1 → publish.py 가 그날 문항 32개까지 통째로 못 올렸다. WARN 은 보고만 하고 막지 않는다.
    """
    return [e for e in errs if "[WARN]" not in e]


def _issues(c: dict) -> dict | None:
    """「시험 쟁점」 절을 풀어 싣는다(note_parts.exam_issues) — 해당 없음이면 대조한 곳만, 쟁점이면 네 칸. 절이 없으면 None."""
    sec = next((s for s in c["sections"] if parts.is_issue_title(s["title"])), None)
    if not sec:
        return None
    r = parts.exam_issues(sec["html"])
    if r["none"]:
        return {"none": True, "ref": r["ref"], "items": []}
    keys = ("exam", "other", "why", "onexam", "body")
    return {"none": False, "ref": "", "items": [
        dict({k: str(it[k]) for k in ("id", "kind", "title")}, **{k: render_cites(it[k], c, "web") for k in keys}) for it in r["issues"]]}


def _exam_points(c: dict) -> dict:
    """「KMLE / USMLE 포인트」(선택 필드 exam_points) — 국내 기준 · 약제 · 역학이 미국과 다를 때 한 줄씩."""
    ep = c.get("exam_points") if isinstance(c.get("exam_points"), dict) else {}
    return {k: _web(ep.get(k), c) for k in ("kmle", "usmle") if str(ep.get(k) or "").strip()}


def _checklists(c: dict) -> list[dict]:
    """점수 · 진단 기준 체크리스트(선택 필드 checklists) — CURB-65 · CHA2DS2-VASc · Wells · Jones 처럼 항목을 세는 기준."""
    out = []
    for ck in c.get("checklists") or []:
        if not isinstance(ck, dict) or not ck.get("name") or not isinstance(ck.get("items"), list):
            continue
        items = []
        for it in ck["items"]:
            if isinstance(it, dict) and it.get("label"):
                items.append({"label": _web(it.get("label"), c), "points": str(it.get("points", "") or "")})
            elif isinstance(it, str) and it.strip():
                items.append({"label": _web(it, c), "points": ""})
        if items:
            out.append({"name": str(ck["name"]), "items": items, "cut": _web(ck.get("cutoffs"), c), "note": _web(ck.get("note"), c)})
    return out


def build() -> tuple[dict, list[str]]:
    concepts, errors = load_concepts()
    links = linked_questions(load_questions())
    order = parts.outline_order(ol.load()[0])       # 서가를 기본틀(해리슨 서술 순서)로 늘어놓는다
    series = parts.series(concepts)
    supports = root_supports(concepts)
    transfer = ConceptLinks(concepts, read_related())
    out = {}
    for cid, c in concepts.items():
        spec = c.get("diagram")
        slot = str(c.get("outline") or "")
        out[cid] = {
            "id": cid, "title": str(c.get("title", "")), "objective": str(c.get("objective", "")),
            "objectiveKind": str(c.get("objective_kind", "")), "condition": str(c.get("condition", "")),
            "topic": str(c.get("topic", "")), "seeAlso": link_values(c, "see_also"),
            "version": c.get("version"), "updated": str(c.get("updated", c.get("date", "")) or ""),
            "reviewStatus": str(c.get("review_status", "unreviewed")), "hash": c["hash"],
            "summary": [str(x) for x in c.get("summary") or []],
            # 판형 12(2026-11-23) — 요약의 칸 · 시험 쟁점 풀이 · 기초 뿌리 · 같은 질환 묶음 · 기본틀 순서. 풀이는 note_parts(PDF 와 같은 함수).
            "slots": [dict(x, html=_web(x["text"], c),
                            groups=[{"lead": _web(g["lead"], c), "items": [_web(i, c) for i in g["items"]]} for g in x["groups"]])
                       for x in parts.summary_slots(c.get("summary"))],
            "issues": _issues(c),
            "layer": "basic" if c.get("layer") == "basic" else "clinical", "discipline": str(c.get("discipline") or ""),
            "roots": [str(x) for x in c.get("roots") or []], "rootsNone": str(c.get("roots_none") or ""),
            "rootSupports": supports.get(cid, []),
            **transfer.fields(cid),
            "outline": slot, "order": order[slot][1] if slot in order else None,
            "series": series.get(cid, []),
            "examPoints": _exam_points(c), "checklists": _checklists(c),
            "sections": [dict(s, html=render_cites(s["html"], c, "web"), issue=parts.is_issue_title(s["title"])) for s in c["sections"]],
            "tables": [{"title": str(tb.get("title", "")), "columns": [str(x) for x in tb.get("columns") or []],
                        "rows": [[_web(x, c) for x in r] for r in tb.get("rows") or []], "note": _web(tb.get("note"), c)}
                       for tb in c.get("tables") or [] if isinstance(tb, dict)],
            "pitfalls": [{"contrast": str(pf.get("contrast", "")), "point": _web(pf.get("point"), c),
                          "exception": _web(pf.get("exception"), c),
                          "cites": " ".join(_web(f"[[{x}]]", c) for x in pf.get("cites") or [])}
                         for pf in c.get("pitfalls") or [] if isinstance(pf, dict)],
            "diagramNotes": [_web(x, c) for x in c.get("diagram_notes") or []],
            "criteria": [{k: (str(v) if not isinstance(v, list) else [str(x) for x in v]) for k, v in cr.items()}
                         for cr in c.get("criteria") or [] if isinstance(cr, dict)],
            "sources": [_source(s) for s in c.get("sources") or [] if isinstance(s, dict)],
            "checks": [dict({"q": str(k.get("q", "")), "a": str(k.get("a", ""))},
                            **({"d": [x if isinstance(x, dict) else str(x) for x in k["d"]]} if isinstance(k.get("d"), list) and k["d"] else {}))
                       for k in c.get("checks") or [] if isinstance(k, dict)],
            "variants": [_variant(cid, v) for v in c.get("variants") or [] if isinstance(v, dict)],
            "figures": [_figure(f) for f in c.get("figures") or [] if isinstance(f, dict) and _figure(f)],
            "diagramTitle": str((spec or {}).get("title", "")),
            "geo": c.get("geo"),
            "steps": dd.text_steps(spec) if c.get("geo") else [],
            "questions": links.get(cid, []),
            "hasErrors": bool(blocking(c["errors"])),
        }
    return out, errors


def main() -> int:
    data, errors = build()
    for e in errors:
        print("  ⚠" if "[WARN]" in e else "  ✗", e)
    import web_chunks
    web_chunks.write_object("concepts", "MEDKOS_CONCEPTS", data,
                            source="content/concepts/**/*.md", script="export_concepts_web.py", legacy=OUT)
    print(f"생성: {web_chunks.summary('concepts')} ({len(data)}개 정리본)")
    return 1 if blocking(errors) else 0


if __name__ == "__main__":
    sys.exit(main())
