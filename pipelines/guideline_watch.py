"""guideline_watch.py — 지침이 새 판으로 바뀌면 옛 판을 근거로 쓴 문항·정리본을 찾아 준다(결정론, 2026-12-22 사용자 지시).

왜: `check_sources.py` 는 정리본 `sources` 에 적힌 논문의 정정·철회 표시만 본다. ① **문항** 속 지침 인용은 아무도 보지 않았고,
② 새 판은 옛 논문의 정정이 아니라 **다른 논문**이라 지문에도 잡히지 않는다(ADA 2027 · AHA/ACC 비후성 심근병증 2026 등).

등록부: content/outline/guideline_watch.yaml — 지침 갈래마다 「인용을 알아보는 말」 + 「확인한 최신 판」 + PubMed 검색식.
코드는 **내용을 판정하지 않는다.** 옛 판을 인용했다는 사실만 낸다. 정답이 바뀌는지는 사람(PC 세션)이 원문으로 대조한 뒤
  · 고쳤으면 새 판을 함께 인용한다(그러면 목록에서 빠진다)
  · 바꿀 것이 없으면 등록부의 `reviewed` 에 문항 id 와 이유를 적는다(그 판에 한해 다시 나오지 않는다. 더 새 판이 나오면 다시 나온다)

사용
  python pipelines/guideline_watch.py                    # 옛 판을 인용한 문항·정리본 목록(네트워크 없음)
  python pipelines/guideline_watch.py --id esc-pericarditis   # 갈래 하나만
  python pipelines/guideline_watch.py --check            # 등록부 형식 검사
  python pipelines/guideline_watch.py --detect           # PubMed 에서 등록부보다 새 판 후보 찾기 + 등록된 판의 철회 · 우려 표명 · 정정문(PC · Actions)
  python pipelines/guideline_watch.py --detect --markdown report.md   # 위 둘을 한 문서로(Actions 가 이슈 본문으로 쓴다)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
REGISTRY = ROOT / "content" / "outline" / "guideline_watch.yaml"
FOLDERS = ("kmle", "usmle", "imaging", "concepts")
EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"
UA = {"User-Agent": "MedKOS-guideline-watch/1 (study notes)"}
NCBI_GAP = 0.4                    # 키 없이 초당 3건
YEAR = re.compile(r"(?<![\d.:/-])((?:19|20)\d\d)(?![\d/])")
DOI = re.compile(r"10\.\d{4,9}/\S+")
EXAM = re.compile(r"\b(?:KMLE|USMLE|NBME)\s*(?:19|20)\d\d")
# 새 판이 아니라 새 판에 딸린 글(해설 · 편지 · 요약 · 정정) — 후보에서 뺀다
SIDE = re.compile(r"commentar|commandments|correspondence|response to|reply|letter|erratum|corrigendum|correction|highlights?\b|"
                  r"what'?s new|primer|perspective|key (?:points|priorities)|adherence|impact of|interpret|review of|summary of|"
                  r"executive summary|systematic (?:literature )?review|survey|comparison|validation|according to|in the era of|"
                  r"case-based|implementation|critique|editorial", re.I)
NEAR = (130, 260)                 # 기관 이름 앞뒤로 이만큼 안에 있는 주제 · 연도만 그 지침의 것으로 본다(긴 해설 문장에서 우연히 겹치는 것을 막는다)
REQUIRED = ("id", "name", "org", "topic", "latest", "query", "title")


def load(path: Path = REGISTRY) -> list[dict]:
    return (yaml.safe_load(path.read_text(encoding="utf-8")) or {}).get("guidelines") or []


def check(regs: list[dict]) -> list[str]:
    errs, seen = [], set()
    for i, g in enumerate(regs):
        gid = g.get("id") or f"#{i}"
        for k in REQUIRED:
            if not g.get(k):
                errs.append(f"{gid}: `{k}` 가 없다")
        if gid in seen:
            errs.append(f"{gid}: id 가 겹친다")
        seen.add(gid)
        for k in ("org", "topic", "title", "not"):
            try:
                re.compile(g.get(k) or "")
            except re.error as ex:
                errs.append(f"{gid}: `{k}` 정규식 오류 — {ex}")
        lat = g.get("latest") or {}
        if not isinstance(lat.get("year"), int):
            errs.append(f"{gid}: latest.year 는 숫자")
        if not (lat.get("pmid") or lat.get("url")):
            errs.append(f"{gid}: latest 에 pmid 나 url 이 있어야 한다(확인한 판만 적는다)")
        if not re.match(r"20\d\d-\d\d-\d\d$", str(lat.get("checked_at", ""))):
            errs.append(f"{gid}: latest.checked_at 은 YYYY-MM-DD")
        for r in g.get("reviewed") or []:
            if not (r.get("ids") and r.get("year") and r.get("note")):
                errs.append(f"{gid}: reviewed 항목은 ids · year · note 가 모두 있어야 한다")
    return errs


def segments(text: str) -> list[str]:
    """인용 하나씩으로 쪼갠다. 문항은 한 줄에 여러 출처를 「 · 」나 「;」로 잇고, 정리본은 줄마다 한 칸이다."""
    out = []
    for line in text.splitlines():
        if len(line) < 12:
            continue
        for s in re.split(r"\s+·\s+|\s*[;|]\s+(?=[A-Z가-힣\d])|\"\s*,\s*\"|<br>|\s+/\s+", line):
            if len(s) >= 12:
                out.append(s)
    return out


def years(seg: str) -> list[int]:
    s = EXAM.sub(" ", DOI.sub(" ", seg))
    return [int(y) for y in YEAR.findall(s)]


def compiled(regs: list[dict]) -> list[tuple]:
    return [(g, re.compile(g["org"]), re.compile(g["topic"], re.I), re.compile(g["not"], re.I) if g.get("not") else None) for g in regs]


def outdated(text: str, regs) -> list[tuple[dict, int, str]]:
    """[(지침, 인용한 해, 그 인용 글)] — 옛 판만 인용한 갈래. 같은 글에 최신 판이 함께 있으면 내지 않는다."""
    regs = compiled(regs) if regs and isinstance(regs[0], dict) else regs
    segs = [s for s in segments(text) if years(s)]
    out = []
    for g, org, topic, no in regs:
        cited = []
        for s in segs:
            for m in org.finditer(s):
                near = s[max(0, m.start() - NEAR[0]):m.end() + NEAR[1]]
                ys = years(near)
                if ys and topic.search(near) and not (no and no.search(near)):
                    cited.append((max(ys), re.sub(r"\s+", " ", near).strip(' -"*')[:180]))
        if cited and max(y for y, _ in cited) < g["latest"]["year"]:
            y, seg = max(cited, key=lambda c: c[0])
            out.append((g, y, seg))
    return out


def source_lines(text: str) -> str:
    """정리본 머리말 `sources` 를 출처마다 한 줄로 편다. 기관 · 제목 · 연도가 다른 줄에 있어 줄 단위로는 옛 판을 놓친다(가와사키병 2017 이 그랬다)."""
    parts = re.split(r"^---\s*$", text, maxsplit=2, flags=re.M)
    if len(parts) < 3 or "\nsources:" not in parts[1]:
        return ""
    try:
        srcs = (yaml.load(parts[1], Loader=getattr(yaml, "CSafeLoader", yaml.SafeLoader)) or {}).get("sources") or []
    except yaml.YAMLError:
        return ""                                          # 머리말이 깨진 것은 concepts.py 가 잡는다
    out = []
    for s in srcs:
        if isinstance(s, dict) and s.get("year"):
            line = " ".join(str(s.get(k) or "") for k in ("year", "org", "title"))
            out.append(re.sub(r"[;|/\"]|\s·\s", " ", line))    # 한 출처가 쪼개지지 않게 구분 기호를 지운다
    return "\n".join(out)


def reviewed(g: dict, doc_id: str) -> bool:
    """이 최신 판에 대해 이미 대조하고 바꿀 것이 없다고 적은 문항인가(더 새 판이 나오면 다시 False)."""
    return any(r["year"] >= g["latest"]["year"] and doc_id in r["ids"] for r in g.get("reviewed") or [])


def scan(regs: list[dict], root: Path = ROOT) -> dict[str, list[tuple[str, int, str]]]:
    comp, res = compiled(regs), {g["id"]: [] for g in regs}
    for folder in FOLDERS:
        for f in sorted((root / "content" / folder).rglob("*.md")):
            text = f.read_text(encoding="utf-8")
            if folder == "concepts":
                text += "\n" + source_lines(text)
            for g, y, seg in outdated(text, comp):
                if not reviewed(g, f.stem):
                    res[g["id"]].append((f.stem, y, seg))
    return res


_LAST = [0.0]


def fetch(url: str) -> dict:
    wait = _LAST[0] + NCBI_GAP - time.monotonic()
    if wait > 0:
        time.sleep(wait)
    _LAST[0] = time.monotonic()
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


NOTICE = {"RetractionIn": "철회", "ExpressionOfConcernIn": "우려 표명", "ErratumIn": "정정문"}


def fetch_text(url: str) -> str:
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
        return r.read().decode("utf-8", "replace")


def notices(regs: list[dict], getter=fetch_text) -> tuple[list[dict], list[str]]:
    """등록된 최신 판에 붙은 철회 · 우려 표명 · 정정문. 읽고 처리한 것은 등록부 `latest.notices_seen` 에 PMID 로 적으면 나오지 않는다."""
    by: dict[str, list[dict]] = {}
    for g in regs:
        for p in [g["latest"].get("pmid"), *(g.get("watch_pmids") or [])]:      # watch_pmids: 기준으로 쓰지는 않지만 지켜볼 문서
            if p:
                by.setdefault(str(p), []).append(g)
    if not by:
        return [], []
    try:
        root = ET.fromstring(getter(f"{EUTILS}efetch.fcgi?db=pubmed&retmode=xml&id={','.join(by)}"))
    except Exception as ex:
        return [], [f"철회 · 정정 확인: {type(ex).__name__}"]
    out, got = [], set()
    for art in root.iter("PubmedArticle"):
        pmid = art.findtext("./MedlineCitation/PMID")
        got.add(pmid)
        for c in art.iter("CommentsCorrections"):
            kind = NOTICE.get(c.get("RefType", ""))
            for g in by.get(pmid, []) if kind else []:
                npm = c.findtext("PMID") or ""
                if npm not in {str(p) for p in g["latest"].get("notices_seen") or []}:
                    out.append(dict(id=g["id"], kind=kind, pmid=npm, ref=(c.findtext("RefSource") or "")[:120]))
    order = list(NOTICE.values())
    out.sort(key=lambda n: (order.index(n["kind"]), n["id"]))
    return out, [f"{g['id']}: PubMed 기록 없음" for p, gs in by.items() if p not in got for g in gs]


def search_ids(g: dict, getter=fetch) -> list[str]:
    q = urllib.parse.quote(f"({g['query']}) AND {g['latest']['year']}:3000[dp]")
    ids = getter(f"{EUTILS}esearch.fcgi?db=pubmed&retmode=json&sort=pub_date&retmax=20&term={q}")["esearchresult"].get("idlist") or []
    skip = {str(g["latest"].get("pmid", ""))} | {str(p) for p in g.get("ignore_pmids") or []}
    return [i for i in ids if i not in skip]


def newer(g: dict, ids: list[str], res: dict) -> list[dict]:
    """등록부의 최신 판보다 새 판으로 보이는 PubMed 기록. 제목이 `title` 에 맞고, 딸린 글이 아니고, 해가 더 새것이어야 한다."""
    out, pat = [], re.compile(g["title"], re.I)
    for i in ids:
        r = res.get(i) or {}
        t = re.sub(r"<[^>]+>", "", r.get("title", ""))
        if not pat.search(t) or (SIDE.search(t) and not g.get("side_ok")):
            continue
        # 제목에 판의 해가 있으면 그것으로, 없으면 나온 해로 본다(2023년 판이 2024년 1월호에 실리는 일이 흔하다)
        ty = [int(y) for y in YEAR.findall(t)]
        py = re.match(r"\d{4}", r.get("pubdate", ""))
        if (max(ty) if ty else int(py[0]) if py else 0) > g["latest"]["year"]:
            out.append(dict(pmid=i, title=t, date=r.get("pubdate", ""), journal=r.get("source", "")))
    return out


def detect(regs: list[dict], getter=fetch) -> tuple[dict[str, list[dict]], list[str]]:
    """(갈래별 새 판 후보, 확인하지 못한 갈래). 하나가 막혀도 나머지는 본다 — 못 본 것은 못 봤다고 적는다."""
    ids, failed, res = {}, [], {}
    for g in regs:
        try:
            ids[g["id"]] = search_ids(g, getter)
        except Exception as ex:
            failed.append(f"{g['id']}: {type(ex).__name__}")
    flat = sorted({i for v in ids.values() for i in v})
    for k in range(0, len(flat), 150):                     # 요약은 한꺼번에 받는다(요청 수 · 시간)
        part = flat[k:k + 150]
        try:
            res.update(getter(f"{EUTILS}esummary.fcgi?db=pubmed&retmode=json&id={','.join(part)}")["result"])
        except Exception as ex:
            failed += [f"{gid}: {type(ex).__name__}" for gid, v in ids.items() if set(v) & set(part)]
    found = {g["id"]: newer(g, ids[g["id"]], res) for g in regs if g["id"] in ids}
    return {k: v for k, v in found.items() if v}, failed


def link(pmid: str) -> str:
    return f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/"


def markdown(regs, stale, found, failed, notes=()) -> str:
    by = {g["id"]: g for g in regs}
    new = sorted({c["pmid"] for cs in found.values() for c in cs} | {n["pmid"] for n in notes if n["pmid"]})
    out = [f"<!-- guideline-watch:{','.join(new)} -->",
           "지침이 새 판으로 바뀌었는지 매주 PubMed 에서 확인합니다. 자동으로 고치지 않습니다 — 원문 대조가 먼저입니다.", ""]
    out.append("## 새 판 후보")
    if found:
        for gid, cs in found.items():
            out.append(f"- **{by[gid]['name']}** (등록된 최신 판 {by[gid]['latest']['year']})")
            out += [f"  - {c['date']} · [{c['title'][:160]}]({link(c['pmid'])})" for c in cs[:4]]
    else:
        out.append("- 없음")
    if notes:
        out += ["", "## 등록된 판에 붙은 알림"]
        for n in notes:
            out += [f"- **{by[n['id']]['name']}** {by[n['id']]['latest']['year']}년 판 — {n['kind']}",
                    f"  - [{n['ref'] or n['pmid']}]({link(n['pmid'])})"]
    out += ["", "## 옛 판을 인용한 문항 · 정리본"]
    rows = sorted(((g, stale[g["id"]]) for g in regs if stale.get(g["id"])), key=lambda x: -len(x[1]))
    for g, hits in rows:
        ids = ", ".join(f"`{h[0]}`({h[1]})" for h in hits[:30]) + (f" 외 {len(hits) - 30}개" if len(hits) > 30 else "")
        out.append(f"- **{g['name']}** → {g['latest']['year']}년 판: {len(hits)}개 — {ids}")
        out += [f"  - 바뀐 것: {c}" for c in g.get("changes") or []]
    if not rows:
        out.append("- 없음")
    if failed:
        out += ["", "이번에 확인하지 못한 갈래: " + ", ".join(failed)]
    return "\n".join(out) + "\n"


MARK = re.compile(r"<!-- guideline-watch:([\d,]*) -->")


def news(old: str, new: str) -> str:
    """지난 보고에 없던 새 판 후보만 — 이슈에 댓글로 달 글. 새것이 없으면 빈 글(알림 없음)."""
    def pmids(t):
        m = MARK.search(t)
        return set(m[1].split(",")) - {""} if m else set()
    fresh = pmids(new) - pmids(old)
    lines, head = [], None
    for line in new.split("## 옛 판을 인용한")[0].splitlines():
        if line.startswith("- "):
            head = line
        elif any(link(p) in line for p in fresh):
            if head:
                lines.append(head)
                head = None
            lines.append(line)
    return "새 판으로 보이는 지침이나, 등록된 판에 붙은 알림이 나왔습니다.\n\n" + "\n".join(lines) + "\n" if lines else ""


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--detect", action="store_true")
    ap.add_argument("--id")
    ap.add_argument("--markdown")
    ap.add_argument("--news", nargs=2, metavar=("지난보고", "이번보고"), help="지난 보고에 없던 새 판 후보만 찍는다")
    a = ap.parse_args(argv)
    if a.news:
        sys.stdout.write(news(*(Path(p).read_text(encoding="utf-8") for p in a.news)))
        return 0
    regs = load()
    errs = check(regs)
    if errs or a.check:
        print("\n".join(errs) or f"guideline_watch --check 통과: {len(regs)}개 갈래")
        return 1 if errs else 0
    if a.id:
        regs = [g for g in regs if g["id"] == a.id]
        if not regs:
            print(f"그런 갈래가 없다: {a.id}")
            return 1
    stale = scan(regs)
    found, failed = detect(regs) if a.detect else ({}, [])
    notes, nfail = notices(regs) if a.detect else ([], [])
    failed = failed + nfail
    if a.markdown:
        Path(a.markdown).write_text(markdown(regs, stale, found, failed, notes), encoding="utf-8", newline="\n")
    for g in sorted(regs, key=lambda g: -len(stale[g["id"]])):
        for c in found.get(g["id"], []):
            print(f"[새 판 후보] {g['name']} {g['latest']['year']} → {c['date']} {c['title'][:110]} (PMID {c['pmid']})")
        if stale[g["id"]]:
            print(f"[옛 판 인용] {g['name']} → 최신 {g['latest']['year']} · {len(stale[g['id']])}개")
            for did, y, seg in stale[g["id"]]:
                print(f"    {did} ({y})  {seg[:120]}")
    for n in notes:
        print(f"[{n['kind']}] {n['id']} — {n['ref']} (PMID {n['pmid']})")
    for f in failed:
        print(f"[확인 못 함] {f}")
    print(f"갈래 {len(regs)}개 · 옛 판 인용 {sum(map(len, stale.values()))}건" + (f" · 새 판 후보 {sum(map(len, found.values()))}건" if a.detect else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
