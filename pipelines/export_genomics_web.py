#!/usr/bin/env python3
"""export_genomics_web.py — 「유전체학」 창(content/genomics/**/*.md)을 웹 번들로 내보낸다. (2026-12-09)

두 가지 문서가 있다.
  1) 장(kind: chapter) — content/genomics/chapters/genomics-chNN.md
     교과서 T. A. Brown, Genomes 5(2023)의 **장 순서만** 뼈대로 쓴다. 본문은 교과서를 옮긴 것이 아니라 새로 쓴 것이다.
     frontmatter: part(1~4) · chapter(1~18) · subtopic(우리말 장 제목) · status(outline | full) · labs[] · problems[] · minutes
     본문 절: ## 한눈에 / ## 열쇠 낱말 / ## 열린 물음            ← outline(뼈대)도 반드시
              ## 깊이 읽기 / ## 스스로 묻기 / ## 의학과 닿는 자리 / ## 더 읽을 것   ← full(깊이 읽기)이면 반드시
     「스스로 묻기」는  ### 질문  + 그 아래 답 문단.
  2) 열린 문제 스레드(kind: problem) — content/genomics/problems/genomics-pNN.md
     사용자와 Claude 가 서로 질문을 던지며 자라는 긴 글이다. 답이 없으면 「모른다」고 적는다.
     frontmatter: subtopic(제목) · area[] · chapters[] · labs[] · status(open | parked | answered) · updated
     본문 절: ## 물음 / ## 알려진 것 / ## 아직 모르는 것 / ## 스레드 / ## 작은 실험 / ## 문헌
     「스레드」의 차례:  ### Claude · YYYY-MM-DD   또는   ### 나 · YYYY-MM-DD
     「문헌」은 번호 목록이고, 줄마다 PMID · DOI · arXiv 번호 가운데 하나가 있어야 한다(이 번호로 실제 대조한 것만 싣는다).

산출물: window.GENOMICS (docs/genomics.js) = {generated, book, parts[], chapters[], problems[]}
사용: python pipelines/export_genomics_web.py [--check]
"""
from __future__ import annotations

import json
import re
import sys
from datetime import date
from pathlib import Path

from frontmatter import load

ROOT = Path(__file__).resolve().parent.parent
GEN_DIR = ROOT / "content" / "genomics"
OUT = ROOT / "docs" / "genomics.js"

BOOK = {
    "title": "Genomes 5", "author": "T. A. Brown", "year": 2023, "publisher": "CRC Press",
    "note": "장 순서만 이 교과서를 따른다. 본문은 교과서를 옮긴 것이 아니라 새로 쓴 것이고, 교과서 원문과 대조하기 전이다.",
}
PARTS = [
    {"n": 1, "title": "유전체를 어떻게 연구하는가", "en": "How Genomes Are Studied",
     "blurb": "DNA 를 다루고, 지도를 그리고, 서열을 읽고, 읽은 서열에 뜻을 붙이는 방법."},
    {"n": 2, "title": "유전체의 생김새", "en": "Genome Anatomies",
     "blurb": "진핵생물의 핵, 세균과 세포소기관, 바이러스와 움직이는 유전 요소 — 유전체는 어떻게 짜여 있는가."},
    {"n": 3, "title": "유전체는 어떻게 발현되는가", "en": "How Genomes Are Expressed",
     "blurb": "염색질을 열고, 단백질이 DNA 에 붙고, 전사체와 단백질체가 만들어지는 과정과 그 조절."},
    {"n": 4, "title": "유전체는 어떻게 복제되고 진화하는가", "en": "How Genomes Are Replicated and Evolve",
     "blurb": "복제, 재조합과 전이, 변이와 복구, 그리고 유전체가 긴 시간 동안 바뀌어 온 길."},
]
# 장 번호 → (부, 교과서의 영어 장 제목). 2026-12-09 출판사 목차에서 확인.
CHAPTERS = {
    1: (1, "Genomes, Transcriptomes and Proteomes"), 2: (1, "Studying DNA"), 3: (1, "Mapping Genomes"),
    4: (1, "Sequencing Genomes"), 5: (1, "Genome Annotation"), 6: (1, "Identifying Gene Functions"),
    7: (2, "Eukaryotic Nuclear Genomes"), 8: (2, "Genomes of Prokaryotes and Eukaryotic Organelles"),
    9: (2, "Virus Genomes and Mobile Genetic Elements"),
    10: (3, "Accessing the Genome"), 11: (3, "The Role of DNA-Protein Interactions in Genome Expression"),
    12: (3, "Transcriptomes"), 13: (3, "Proteomes"), 14: (3, "Genome Expression in the Context of Cell and Organism"),
    15: (4, "Genome Replication"), 16: (4, "Recombination and Transposition"),
    17: (4, "Mutations and DNA Repair"), 18: (4, "How Genomes Evolve"),
}

CH_OUTLINE = [("한눈에", "glance"), ("열쇠 낱말", "terms"), ("열린 물음", "open")]
CH_FULL = [("깊이 읽기", "deep"), ("스스로 묻기", "ask"), ("의학과 닿는 자리", "bridge"), ("더 읽을 것", "refs")]
PR_SECTIONS = [("물음", "question"), ("알려진 것", "known"), ("아직 모르는 것", "unknown"),
               ("스레드", "thread"), ("작은 실험", "experiment"), ("문헌", "refs")]
SPEAKERS = ("Claude", "나")
REF_ID = re.compile(r"PMID[:\s]*\d+|doi:\s*10\.\d{4,}|arXiv:\s*(\d{4}\.\d{4,5}|[a-z-]+(\.[A-Z]{2})?/\d{7})", re.I)   # arXiv 는 새 번호 · 옛 번호(cond-mat/0106359) 둘 다
TURN = re.compile(r"^### +(\S+) +· +(\d{4}-\d{2}-\d{2})\s*$")


def split_sections(body: str) -> dict[str, str]:
    """`## 제목` 으로 가른다. 코드 덩이(```) 안의 `## ` 은 제목이 아니다."""
    out: dict[str, str] = {}
    name, buf, fence = None, [], False
    for line in re.sub(r"<!--.*?-->", "", body, flags=re.DOTALL).splitlines():
        if line.strip().startswith("```"):
            fence = not fence
        if line.startswith("## ") and not fence:
            if name is not None:
                out[name] = "\n".join(buf).strip()
            name, buf = line[3:].strip(), []
        elif name is not None:
            buf.append(line)
    if name is not None:
        out[name] = "\n".join(buf).strip()
    return out


def parse_ask(text: str) -> list[dict]:
    """「스스로 묻기」 — `### 질문` 과 그 아래 답."""
    items = []
    for raw in re.split(r"(?m)^### +", text)[1:]:
        q, _, a = raw.partition("\n")
        items.append({"q": q.strip(), "a": a.strip()})
    return items


def parse_thread(text: str) -> tuple[list[dict], list[str]]:
    turns, errs, cur = [], [], None
    for line in text.splitlines():
        m = TURN.match(line)
        if m:
            cur = {"who": m.group(1), "date": m.group(2), "md": []}
            turns.append(cur)
            if cur["who"] not in SPEAKERS:
                errs.append(f"스레드 차례의 이름 「{cur['who']}」 — Claude 또는 나")
        elif line.startswith("### "):
            errs.append(f"스레드 차례 머리말 형식이 아니다: {line[:40]} (### Claude · YYYY-MM-DD)")
        elif cur is not None:
            cur["md"].append(line)
        elif line.strip():
            errs.append("스레드 절이 차례 머리말(### Claude · 날짜) 없이 시작한다")
    for t in turns:
        t["md"] = "\n".join(t["md"]).strip()
        if not t["md"]:
            errs.append(f"{t['who']} · {t['date']} 차례가 비었다")
    return turns, errs


def base(d) -> dict:
    m = d.meta
    return {
        "id": d.id, "title": str(m.get("subtopic", "") or ""),
        "labs": [str(x) for x in (m.get("labs", []) or [])],
        "tags": [str(x) for x in (m.get("tags", []) or [])],
        "confidence": str(m.get("confidence", "") or ""), "date": str(m.get("date", "") or ""),
        "source": str(m.get("source", "") or ""),
    }


def build_chapter(d) -> tuple[dict, list[str]]:
    m, errs = d.meta, []
    c = base(d)
    c.update({"chapter": m.get("chapter"), "status": str(m.get("status", "") or ""),
              "problems": [str(x) for x in (m.get("problems", []) or [])], "minutes": m.get("minutes") or 0})
    if c["chapter"] not in CHAPTERS:
        errs.append("chapter 가 1~18 이 아니다")
    else:
        c["part"], c["en"] = CHAPTERS[c["chapter"]]
        if m.get("part") != c["part"]:
            errs.append(f"part 가 {c['part']} 이어야 한다(교과서 목차)")
        if d.id != f"genomics-ch{c['chapter']:02d}":
            errs.append(f"id 는 genomics-ch{c['chapter']:02d} 이어야 한다")
    if c["status"] not in ("outline", "full"):
        errs.append("status 는 outline 또는 full")
    if not c["title"]:
        errs.append("subtopic(우리말 장 제목)이 없다")
    sec = split_sections(d.body)
    need = CH_OUTLINE + (CH_FULL if c["status"] == "full" else [])
    for name, key in CH_OUTLINE + CH_FULL:
        text = sec.get(name, "")
        if not text and (name, key) in need:
            errs.append(f"「## {name}」 절이 없거나 비었다")
        c[key] = parse_ask(text) if key == "ask" else text
    if c["status"] == "full":
        if len(c["ask"]) < 5:
            errs.append(f"스스로 묻기가 {len(c['ask'])}개다(5개 이상)")
        if any(not a["a"] for a in c["ask"]):
            errs.append("스스로 묻기에 답이 빈 질문이 있다")
        if len(c["deep"]) < 4000:
            errs.append(f"깊이 읽기가 {len(c['deep'])}자다 — full 은 4,000자 이상(짧으면 status: outline)")
        if "### " not in c["deep"]:
            errs.append("깊이 읽기에 소제목(###)이 없다")
    return c, errs


def build_problem(d) -> tuple[dict, list[str]]:
    m, errs = d.meta, []
    p = base(d)
    p.update({"area": [str(x) for x in (m.get("area", []) or [])],
              "chapters": [str(x) for x in (m.get("chapters", []) or [])],
              "status": str(m.get("status", "") or ""), "updated": str(m.get("updated", m.get("date", "")) or "")})
    if not re.fullmatch(r"genomics-p\d{2}", d.id):
        errs.append("id 는 genomics-pNN")
    if p["status"] not in ("open", "parked", "answered"):
        errs.append("status 는 open · parked · answered")
    if not p["title"]:
        errs.append("subtopic(스레드 제목)이 없다")
    sec = split_sections(d.body)
    for name, key in PR_SECTIONS:
        text = sec.get(name, "")
        if not text:
            errs.append(f"「## {name}」 절이 없거나 비었다")
        p[key] = text
    p["thread"], terr = parse_thread(sec.get("스레드", ""))
    errs += terr
    if not any(t["who"] == "Claude" and "?" in t["md"] for t in p["thread"]):
        errs.append("스레드에 Claude 가 던진 질문(물음표)이 없다")
    refs = [ln for ln in p["refs"].splitlines() if re.match(r"^\d+\.\s", ln.strip())]
    if len(refs) < 3:
        errs.append(f"문헌이 {len(refs)}건이다(번호 목록으로 3건 이상)")
    for ln in refs:
        if not REF_ID.search(ln):
            errs.append(f"문헌 줄에 PMID · DOI · arXiv 번호가 없다: {ln.strip()[:50]}")
    p["nrefs"] = len(refs)
    return p, errs


def lab_keys() -> set[str]:
    keys: set[str] = set()
    for pat in ("ailab-labs*.js", "genomics-labs*.js"):
        for f in sorted((ROOT / "docs").glob(pat)):
            keys |= set(re.findall(r'\bLAB\(\s*"([a-z0-9_-]+)"', f.read_text(encoding="utf-8")))
    return keys


DIRECTIVE = re.compile(r"^::([a-z0-9]+)\s+(.+?)\s*$")
VIDEO_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")


def js_keys(glob: str, call: str) -> set[str]:
    keys: set[str] = set()
    for f in sorted((ROOT / "docs").glob(glob)):
        keys |= set(re.findall(r"\b" + call + r'\(\s*"([a-z0-9-]+)"', f.read_text(encoding="utf-8")))
    return keys


def directive_errors(body: str, labs: list[str], figs: set[str], models: set[str]) -> list[str]:
    """글 안의 지시줄(::fig 그림 · ::3d 모형 · ::lab 실험 · ::video 영상)이 가리키는 것이 실제로 있는지 본다."""
    errs, fence = [], False
    for ln in body.splitlines():
        if ln.lstrip().startswith("```"):
            fence = not fence
            continue
        if fence or not ln.startswith("::"):
            continue
        m = DIRECTIVE.match(ln)
        if not m or m.group(1) not in ("fig", "3d", "lab", "video"):
            errs.append(f"모르는 지시줄: {ln[:40]}")
            continue
        kind, parts = m.group(1), [x.strip() for x in m.group(2).split("|")]
        key = parts[0]
        if kind == "fig" and key not in figs:
            errs.append(f"그림 「{key}」 이 없다(docs/genomics-figs*.js 의 FIG)")
        elif kind == "3d" and key not in models:
            errs.append(f"3D 모형 「{key}」 이 없다(docs/genomics-3d.js 의 MODEL)")
        elif kind == "lab" and key not in labs:
            errs.append(f"::lab {key} — frontmatter labs 에 없는 실험이다")
        elif kind == "video" and (len(parts) != 3 or not VIDEO_ID.match(key) or not parts[1] or not parts[2]):
            errs.append(f"::video 는 「유튜브 id(11자) | 제목 | 채널」 이어야 한다: {ln[:50]}")
    return errs


def visual_errors(status: str, deep: str, known: str) -> list[str]:
    """읽기만 하는 글이 되지 않게(2026-12-09) — 깊이 읽기 장은 소절마다 요점 상자 + 그림 · 모형 3개 이상, 스레드는 「알려진 것」에 2개 이상."""
    errs = []
    count = lambda text: len(re.findall(r"^::(?:fig|3d)\s", text, re.M))
    if status == "full":
        for sub in re.split(r"^### +", deep, flags=re.M)[1:]:
            if not re.search(r"^> \*\*요점\*\*", sub, re.M):
                errs.append(f"깊이 읽기 소절 「{sub.splitlines()[0][:20]}」 에 요점 상자(> **요점**: …)가 없다")
        if count(deep) < 3:
            errs.append(f"깊이 읽기에 그림 · 모형(::fig · ::3d)이 {count(deep)}개다 — 3개 이상")
    if status == "problem" and count(known) < 2:
        errs.append(f"「알려진 것」 에 그림 · 모형(::fig · ::3d)이 {count(known)}개다 — 2개 이상")
    return errs


def build() -> tuple[dict, list[str]]:
    figs, models = js_keys("genomics-figs*.js", "FIG"), js_keys("genomics-3d*.js", "MODEL")
    chapters, problems, errs = [], [], []
    for p in sorted(GEN_DIR.rglob("*.md")) if GEN_DIR.exists() else []:
        d = load(p)
        if d.errors:
            errs += [f"{p.name}: {e}" for e in d.errors]
            continue
        kind = str(d.meta.get("kind", ""))
        if d.type != "genomics" or kind not in ("chapter", "problem"):
            errs.append(f"{p.name}: type: genomics · kind: chapter | problem 이어야 한다")
            continue
        if d.id != p.stem:
            errs.append(f"{p.name}: id 와 파일 이름이 다르다")
        item, e = (build_chapter if kind == "chapter" else build_problem)(d)
        errs += [f"{p.name}: {x}" for x in e]
        errs += [f"{p.name}: {x}" for x in directive_errors(d.body, item.get("labs") or [], figs, models)]
        errs += [f"{p.name}: {x}" for x in visual_errors(item.get("status") if kind == "chapter" else "problem", item.get("deep") or "", item.get("known") or "")]
        (chapters if kind == "chapter" else problems).append(item)
    chapters.sort(key=lambda c: c.get("chapter") or 0)
    problems.sort(key=lambda p: p["id"])
    nums = [c.get("chapter") for c in chapters]
    for n in sorted(set(x for x in nums if nums.count(x) > 1)):
        errs.append(f"{n}장이 두 번 나온다")
    known, pid, cid = lab_keys(), {p["id"] for p in problems}, {c["id"] for c in chapters}
    for c in chapters:
        errs += [f"{c['id']}: 열린 문제 「{x}」 가 없다" for x in c["problems"] if x not in pid]
    for p in problems:
        errs += [f"{p['id']}: 장 「{x}」 가 없다" for x in p["chapters"] if x not in cid]
        for x in p["chapters"]:
            ch = next((c for c in chapters if c["id"] == x), None)
            if ch and p["id"] not in ch["problems"]:
                errs.append(f"{p['id']}: {x} 의 problems 에 이 스레드가 없다(서로 가리켜야 한다)")
    if known:
        for it in chapters + problems:
            errs += [f"{it['id']}: 실험 위젯 「{x}」 이 없다" for x in it["labs"] if x not in known]
    return {"generated": date.today().isoformat(), "book": BOOK, "parts": PARTS,
            "chapters": chapters, "problems": problems}, errs


def main() -> int:
    payload, errs = build()
    if errs:
        print("\n".join("[오류] " + e for e in errs))
        return 1
    ch, pr = payload["chapters"], payload["problems"]
    msg = (f"장 {len(ch)}개(깊이 읽기 {sum(1 for c in ch if c['status'] == 'full')}) · "
           f"열린 문제 {len(pr)}개(차례 {sum(len(p['thread']) for p in pr)} · 문헌 {sum(p['nrefs'] for p in pr)})")
    if "--check" in sys.argv:
        print("확인: 유전체학 " + msg)
        return 0
    OUT.write_text(
        "// 자동 생성 파일 — 수정하지 마세요.\n"
        "// 원본: content/genomics/**/*.md  →  `python pipelines/export_genomics_web.py`로 재생성\n"
        "window.GENOMICS = " + json.dumps(payload, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8", newline="\n",
    )
    print(f"생성: {OUT.relative_to(ROOT)}  {msg}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
