#!/usr/bin/env python3
"""export_structbio_web.py — 「🧬 구조화학」 창: content/structbio/** + targets.yaml + docs/assets/structbio/*.json → docs/structbio.js

  python pipelines/export_structbio_web.py --check    # 계약만 본다(오류가 있으면 exit 1, 파일은 쓰지 않는다)
  python pipelines/export_structbio_web.py            # docs/structbio.js 를 만든다

무엇을 보나(--check)
  · 학습 모듈 · 케이스 · 실행 로그의 필수 절, status 별 최소 개수(full = 스스로 묻기 3 · 문헌 2)
  · 문헌 줄마다 PMID · DOI · arXiv 번호가 있는가(export_genomics_web.py 와 같은 규칙 — 번호 없이 적은 문헌은 싣지 않는다)
  · 케이스 · 실행 로그가 가리키는 것이 실제로 있는가: `concepts[]` = content/concepts 의 id, `target_key` = targets.yaml 의 key,
    `pdb_ids` = 그 표적의 등록부에 적힌 번호, `::view <열쇠>` = docs/assets/structbio 의 캐시
  · `::compare <기준> <비교>`(겹쳐 보기): 두 캐시가 모두 있고, 같은 표적이고, 번호가 같은 잔기가 3개 이상인가
    (화면이 그 Cα 들로 강체 정렬한다 — 짝이 없으면 겹칠 수 없다)
  · 실행 로그의 지표(mean_plddt · ptm · iptm · seq_len)가 캐시의 값과 **같은가** — 카드의 숫자를 손으로 고치면 여기서 멈춘다
  · 캐시 자체: 좌표 개수 = 서열 길이 = pLDDT 길이, 값이 유한한가, pLDDT 가 0~100 인가, 부위의 잔기 글자가 서열과 같은가
  · 모델이 찍지 못하는 것: confidence: high · review_status: reviewed

내보내는 것 — window.MEDKOS_STRUCTBIO = {
  generated, stats, modules[], cases[], runs[], targets[], assets{열쇠: {n, mean, source, ...}}  }
본문은 싣는다(화면이 글로 읽는다). 좌표는 docs/assets/structbio/*.json 에서 화면이 따로 받는다(번들을 가볍게).
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "structbio"
CONCEPTS = ROOT / "content" / "concepts"
ASSETS = ROOT / "docs" / "assets" / "structbio"
OUT = ROOT / "docs" / "structbio.js"
TARGETS = CONTENT / "targets.yaml"

MOD_ID = re.compile(r"^sb-mod-(\d{2})$")
CASE_ID = re.compile(r"^sb-case-\d{2}$")
RUN_ID = re.compile(r"^sb-run-\d{4}-\d{4}$")
REF_ID = re.compile(r"PMID[:\s]*\d+|doi:\s*10\.\d{4,}|arXiv:\s*(\d{4}\.\d{4,5}|[a-z-]+(\.[A-Z]{2})?/\d{7})", re.I)
VIEW_RE = re.compile(r"^::view\s+([A-Za-z0-9][A-Za-z0-9-]*)\s*$", re.M)
LAB_RE = re.compile(r"^::lab\s+([a-z0-9]+)\s*$", re.M)
COMPARE_RE = re.compile(r"^::compare\b[ \t]*(.*?)[ \t]*$", re.M)
KEY_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9-]*$")
COMPARE_MIN = 3     # 강체 정렬에 필요한 가장 적은 짝(점 3개 — 그보다 적으면 회전이 정해지지 않는다)
DOC_ID = re.compile(r"`(cn\.[a-z0-9.-]+|genomics-(?:ch|p)\d{2}|ailab-basics-\d+|paper-(?:prep-)?\d*[0-9a-z-]*|rs-\d{4}-\d{4}|sb-(?:mod|case)-\d{2}|sb-run-\d{4}-\d{4})`")
TURN_RE = re.compile(r"^###\s+(나|Claude)\s+·\s+(\d{4}-\d{2}-\d{2})\s*$")

MOD_SECTIONS = ["한눈에", "수학·기하 직관", "아키텍처·원리", "판독·검증 체크", "의학·약리학 연결", "스스로 묻기", "문헌"]
CASE_SECTIONS = ["임상·약리 맥락", "구조적 기전", "변이·결합 포켓 해석", "AlphaFold·실험 구조 한계", "문헌"]
RUN_SECTIONS = ["실행 설정", "실측 지표", "구조 관찰", "스레드"]
LENSES = ("geometry", "algebra", "topology", "graph", "prob_info", "dynamics")
LABS = ("rama", "se3", "pae", "viewer", "bench", "tri", "diff")
TOOLS = ("colabfold", "af3", "rosettafold", "rfdiffusion", "esmfold")
STAGE_NAME = {1: "단백질 3D 기하학", 2: "공진화에서 거리로", 3: "대칭과 대수", 4: "세대별 모델", 5: "신뢰도 판독", 6: "임상·약리 응용"}


def split_sections(body: str) -> dict[str, str]:
    out, cur, buf = {}, None, []
    for ln in body.splitlines():
        m = re.match(r"^##\s+(.+?)\s*$", ln)
        if m:
            if cur is not None:
                out[cur] = "\n".join(buf).strip()
            cur, buf = m.group(1).strip(), []
        elif cur is not None:
            buf.append(ln)
    if cur is not None:
        out[cur] = "\n".join(buf).strip()
    return out


def parse_front(text: str, name: str, errs: list[str]) -> tuple[dict[str, Any], str]:
    if not text.startswith("---"):
        errs.append(f"{name}: frontmatter 가 없다")
        return {}, ""
    try:
        _, fm, body = text.split("---", 2)
        meta = yaml.safe_load(fm) or {}
    except (ValueError, yaml.YAMLError) as e:
        errs.append(f"{name}: frontmatter 를 읽지 못했다 — {e}")
        return {}, ""
    if not isinstance(meta, dict):
        errs.append(f"{name}: frontmatter 가 사전이 아니다")
        return {}, ""
    return meta, body


def check_refs(text: str, name: str, least: int, errs: list[str]) -> list[str]:
    refs = [ln.strip() for ln in text.splitlines() if re.match(r"^\s*\d+\.\s+\S", ln)]
    for ln in refs:
        if not REF_ID.search(ln):
            errs.append(f"{name}: 문헌 줄에 PMID · DOI · arXiv 번호가 없다 — {ln[:60]}")
    if len(refs) < least:
        errs.append(f"{name}: 문헌 {len(refs)}건 — {least}건 이상이어야 한다")
    return refs


def _no_model_claims(meta: dict[str, Any], name: str, errs: list[str]) -> None:
    if str(meta.get("confidence") or "") not in ("low", "medium"):
        errs.append(f"{name}: confidence 는 low | medium 이어야 한다(모델이 high 를 찍지 않는다)")
    if str(meta.get("review_status") or "unreviewed") == "reviewed":
        errs.append(f"{name}: review_status: reviewed 는 사람이 본 뒤에만 적는다")


def _views(body: str, name: str, assets: dict[str, Any], errs: list[str]) -> list[str]:
    out = []
    for key in VIEW_RE.findall(body):
        if key not in assets:
            errs.append(f"{name}: ::view {key} — docs/assets/structbio/{key}.json 이 없다")
        else:
            out.append(key)
    for lab in LAB_RE.findall(body):
        if lab not in LABS:
            errs.append(f"{name}: ::lab {lab} — 아는 위젯은 {', '.join(LABS)}")
    return out


def res_spans(res: list[int]) -> list[list[int]]:
    """잔기 번호 → 이어진 구간 [[첫, 끝], …]. 번들에는 이 요약만 싣는다(번호를 다 싣지 않는다)."""
    out: list[list[int]] = []
    for r in sorted(set(int(x) for x in res)):
        if out and r == out[-1][1] + 1:
            out[-1][1] = r
        else:
            out.append([r, r])
    return out


def _res_set(asset: dict[str, Any]) -> set[int]:
    spans = asset.get("spans")
    if spans is None:
        return set(range(1, int(asset.get("n") or 0) + 1))
    return {r for a, b in spans for r in range(int(a), int(b) + 1)}


def _target_of(asset: dict[str, Any]) -> str:
    """그 캐시가 어느 표적의 것인가 — AlphaFold DB 캐시는 열쇠가 곧 표적이고, 실험 구조 · 내 실행은 target 에 적혀 있다."""
    return str(asset.get("key") or "") if asset.get("source") == "afdb" else str(asset.get("target") or "")


def _compares(body: str, name: str, assets: dict[str, Any], errs: list[str]) -> list[list[str]]:
    """`::compare <기준> <비교>` — 화면이 번호가 같은 Cα 로 강체 정렬해 겹쳐 보여 준다. 겹칠 수 없는 쌍은 여기서 멈춘다."""
    out: list[list[str]] = []
    for raw in COMPARE_RE.findall(body):
        keys = raw.split()
        if len(keys) != 2 or not all(KEY_RE.match(k) for k in keys):
            errs.append(f"{name}: ::compare {raw} — `::compare <기준 열쇠> <비교 열쇠>` 꼴이어야 한다")
            continue
        a, b = keys
        if a == b:
            errs.append(f"{name}: ::compare {a} {b} — 같은 구조끼리는 겹쳐 볼 것이 없다")
            continue
        miss = [k for k in keys if k not in assets]
        if miss:
            for k in miss:
                errs.append(f"{name}: ::compare {a} {b} — docs/assets/structbio/{k}.json 이 없다")
            continue
        ta, tb = _target_of(assets[a]), _target_of(assets[b])
        if ta and tb and ta != tb:
            errs.append(f"{name}: ::compare {a} {b} — 표적이 다르다({ta} · {tb}). 잔기 번호가 같아도 같은 자리가 아니다")
            continue
        shared = len(_res_set(assets[a]) & _res_set(assets[b]))
        if shared < COMPARE_MIN:
            errs.append(f"{name}: ::compare {a} {b} — 번호가 같은 잔기가 {shared}개뿐이다({COMPARE_MIN}개 이상이어야 겹친다)")
            continue
        if [a, b] not in out:
            out.append([a, b])
    return out


def _links(body: str, name: str, known: set[str], errs: list[str]) -> list[str]:
    out = []
    for doc in DOC_ID.findall(body):
        if doc in known:
            out.append(doc)
    return sorted(set(out))


def _genomics_links(meta: dict, name: str, known: set[str], errs: list[str]) -> list[str]:
    refs = meta.get("genomics_links", [])
    if not isinstance(refs, list):
        errs.append(f"{name}: genomics_links 는 장 · 열린 문제 id 목록이어야 한다")
        return []
    out = []
    for gid in refs:
        if not isinstance(gid, str) or not re.fullmatch(r"genomics-(?:ch|p)\d{2}", gid) or gid not in known:
            errs.append(f"{name}: genomics_links 에 없는 장 · 열린 문제 「{gid}」")
        elif gid not in out:
            out.append(gid)
    return out


def _pdb_refs(text: str, name: str, ids: list[str], asset: dict, errs: list[str]) -> None:
    """PDB 대표 문헌이라고 명시한 행만 캐시와 대조한다. 다른 논문은 일반 문헌 규칙을 따른다."""
    records = {r["id"]: r for r in asset.get("pdb", [])}
    for line in text.splitlines():
        m = re.match(r"^\s*\d+\.\s+RCSB PDB ([A-Za-z0-9]{4})\b", line)
        if not m:
            continue
        pdb = m[1].upper()
        if pdb not in ids or pdb not in records:
            errs.append(f"{name}: PDB {pdb} 대표 문헌이 카드나 캐시에 없다")
            continue
        record = records[pdb]
        for key, pattern in (("pmid", r"PMID[:\s]+(\d+)"), ("doi", r"doi:\s*(\S+)")):
            found = re.search(pattern, line, re.I)
            expected = str(record.get(key) or "")
            if (found[1].rstrip(".") if found else "").casefold() != expected.casefold():
                errs.append(f"{name}: PDB {pdb} 대표 문헌의 {key}가 캐시와 다르다")


def load_assets(folder: Path = ASSETS) -> tuple[dict[str, Any], list[str]]:
    """구조 캐시를 읽고 그 자체의 정합성을 본다. 글이 쓰는 요약만 돌려준다(좌표는 화면이 따로 받는다)."""
    errs: list[str] = []
    out: dict[str, Any] = {}
    for p in sorted(folder.glob("*.json")) if folder.exists() else []:
        name = p.stem
        try:
            b = json.loads(p.read_text(encoding="utf-8"))
        except (OSError, ValueError) as e:
            errs.append(f"{p.name}: 읽지 못했다 — {e}")
            continue
        if b.get("key") != name:
            errs.append(f"{p.name}: key 「{b.get('key')}」 가 파일 이름과 다르다")
            continue
        n, seq, ca, ss = b.get("n"), b.get("seq") or "", b.get("ca") or [], b.get("ss") or ""
        if not (isinstance(n, int) and n == len(seq) == len(ca) == len(ss)):
            errs.append(f"{p.name}: 길이가 어긋난다(n {n} · seq {len(seq)} · ca {len(ca)} · ss {len(ss)})")
            continue
        if any(len(q) != 3 or any(not isinstance(v, (int, float)) or v != v for v in q) for q in ca):
            errs.append(f"{p.name}: 좌표에 수가 아닌 값이 있다")
            continue
        pl = b.get("plddt")
        if pl is not None:
            if len(pl) != n or any(not isinstance(v, (int, float)) or not (0 <= v <= 100) for v in pl):
                errs.append(f"{p.name}: pLDDT 가 0~100 범위의 {n}개가 아니다")
                continue
            mean = round(sum(pl) / n, 2)
            if b.get("meanPlddt") is None or abs(float(b["meanPlddt"]) - mean) > 1.0:
                errs.append(f"{p.name}: meanPlddt {b.get('meanPlddt')} 가 잔기별 값의 평균({mean})과 다르다")
        # 부위의 잔기 글자는 등록부(UniProt 서열)의 것이다. 실험 구조에서 다를 수 있는데, 그때는 그 차이가
        # 캐시의 diffs(예: T315I — 바로 이 케이스의 변이)에 적혀 있어야 한다. 적혀 있지 않으면 번호가 틀어진 것이다.
        diffs = set(b.get("diffs") or [])
        for st in b.get("sites") or []:
            r, aa = st.get("res"), st.get("aa")
            res = b.get("res") or list(range(1, n + 1))
            if r in res and seq[res.index(r)] != aa and f"{aa}{r}{seq[res.index(r)]}" not in diffs:
                errs.append(f"{p.name}: 부위 {aa}{r} 가 캐시의 서열({seq[res.index(r)]})과 다르고 diffs 에도 없다")
        pg = b.get("paeGrid")
        if pg is not None and len(pg.get("values") or []) != pg.get("size", 0) ** 2:
            errs.append(f"{p.name}: PAE 칸 수가 size² 이 아니다")
        res = b.get("res")
        if res is not None and (len(res) != n or any(not isinstance(r, int) for r in res) or len(set(res)) != n):
            errs.append(f"{p.name}: res(잔기 번호)가 서로 다른 정수 {n}개가 아니다")
            continue
        out[name] = {"key": name, "n": n, "spans": res_spans(res if res is not None else range(1, n + 1)), "source": b.get("source"), "label": b.get("label") or b.get("name") or "",
                     "gene": b.get("gene") or "", "uniprot": b.get("uniprot"), "pdbId": b.get("pdbId"), "target": b.get("target"),
                     "tool": b.get("tool"), "chain": b.get("chain"), "meanPlddt": b.get("meanPlddt"), "ptm": b.get("ptm"),
                     "iptm": b.get("iptm"), "resolution": b.get("resolution"), "method": b.get("method"), "fetchedAt": b.get("fetchedAt"),
                     "version": b.get("version"), "ss": {k: ss.count(k) for k in "HEC"},
                     "pae": {k: pg[k] for k in ("size", "n", "max", "mean")} if pg else None,
                     "ligands": [{"comp": l.get("comp"), "name": l.get("name") or l.get("comp"), "atoms": len(l.get("atoms") or [])} for l in b.get("ligands") or []],
                     "sites": b.get("sites") or [], "structures": b.get("structures") or [], "pdb": b.get("pdb") or [],
                     "diffs": b.get("diffs") or [], "run": b.get("run")}
    return out, errs


CHANNELS = {"kcnh2": "Q12809", "scn5a": "Q14524", "kcnq1": "P51787"}


def load_targets(path: Path = TARGETS) -> tuple[list[dict[str, Any]], list[str]]:
    errs: list[str] = []
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    except (OSError, yaml.YAMLError) as e:
        return [], [f"targets.yaml: {e}"]
    raw = data.get("targets")
    if not isinstance(raw, dict) or not raw:
        return [], ["targets.yaml: targets 가 비었다"]
    out = []
    for key in sorted(raw):
        t = raw[key] or {}
        if key in CHANNELS and (t.get("uniprot") != CHANNELS[key] or t.get("gene") != key.upper()
                                or t.get("domains") != ["transmembrane", "pore", "cytoplasmic"]):
            errs.append(f"{key}: 이온채널 표적 등록 오류")
        out.append({**({"domains": t.get("domains"), "cache_optional": t.get("cache_optional") is True}
                       if key in CHANNELS else {}), "key": key, "name": str(t.get("name") or key), "gene": str(t.get("gene") or ""), "uniprot": str(t.get("uniprot") or ""),
                    "pdb_ids": [str(p).upper() for p in (t.get("pdb_ids") or [])],
                    "sites": [{"res": s.get("res"), "aa": s.get("aa"), "kind": s.get("kind"), "label": s.get("label")} for s in (t.get("sites") or [])],
                    "concepts": [str(c) for c in (t.get("concepts") or [])],
                    "structures": [{"pdb": str(s.get("pdb") or "").upper(), "chain": str(s.get("chain") or ""), "label": str(s.get("label") or "")}
                                   for s in (t.get("structures") or [])]})
    return out, errs


def known_ids() -> set[str]:
    out = set()
    for folder, pat in ((CONCEPTS, "**/*.md"), (ROOT / "content" / "genomics", "**/*.md"), (ROOT / "content" / "basic", "**/*.md"),
                        (ROOT / "content" / "ailab", "**/*.md"), (ROOT / "content" / "papers", "**/*.md"), (ROOT / "content" / "reasoning", "*.md")):
        for p in folder.glob(pat) if folder.exists() else []:
            m = re.search(r"^id:\s*(\S+)\s*$", p.read_text(encoding="utf-8")[:600], re.M)
            if m:
                out.add(m.group(1).strip().strip('"\''))
    return out


def build(assets: dict[str, Any] | None = None, targets: list[dict[str, Any]] | None = None,
          docs: list[tuple[dict[str, Any], str, str]] | None = None, concepts: set[str] | None = None,
          known: set[str] | None = None, today: str | None = None) -> tuple[dict[str, Any], list[str]]:
    """순수 함수 — 넘긴 것만 본다(시험은 고정 픽스처를 넘긴다). docs = [(meta, body, 파일 이름), …]"""
    errs: list[str] = []
    if assets is None:
        assets, errs = load_assets()
    if targets is None:
        t, te = load_targets()
        targets, errs = t, errs + te
    if docs is None:
        docs = []
        for sub in ("modules", "cases", "runs"):
            for p in sorted((CONTENT / sub).glob("*.md")) if (CONTENT / sub).exists() else []:
                text = p.read_text(encoding="utf-8")
                meta, body = parse_front(text, p.name, errs)
                if meta:
                    docs.append((meta, body, p.name))
    if concepts is None:
        concepts = {re.search(r"^id:\s*(\S+)", p.read_text(encoding="utf-8")[:400], re.M).group(1)
                    for p in CONCEPTS.glob("**/*.md") if re.search(r"^id:\s*(\S+)", p.read_text(encoding="utf-8")[:400], re.M)}
    if known is None:
        known = known_ids() | {str(m.get("id")) for m, _, _ in docs}
    tkeys = {t["key"] for t in targets}
    tpdb = {t["key"]: set(t["pdb_ids"]) for t in targets}

    for t in targets:
        for cid in t["concepts"]:
            if cid not in concepts:
                errs.append(f"targets.yaml {t['key']}: concepts 의 「{cid}」 가 content/concepts 에 없다")
        channel = t["key"] in CHANNELS and CHANNELS[t["key"]] == t.get("uniprot")
        if channel and t["key"] in assets and assets[t["key"]].get("uniprot") != t["uniprot"]:
            errs.append(f"{t['key']}: 캐시 UniProt 불일치")
        if t["key"] not in assets and not (channel and t.get("cache_optional") is True):
            errs.append(f"targets.yaml {t['key']}: 구조 캐시(docs/assets/structbio/{t['key']}.json)가 없다 — fetch_structbio.py 를 돌린다")

    modules: list[dict[str, Any]] = []
    cases: list[dict[str, Any]] = []
    runs: list[dict[str, Any]] = []
    for meta, body, name in docs:
        did = str(meta.get("id") or "")
        kind = str(meta.get("kind") or "")
        if str(meta.get("type") or "") != "structbio":
            errs.append(f"{name}: type 은 structbio 여야 한다")
            continue
        sec = split_sections(body)
        _no_model_claims(meta, did or name, errs)
        views = _views(body, did or name, assets, errs)
        compares = _compares(body, did or name, assets, errs)
        links = _links(body, did or name, known, errs)
        genomics = _genomics_links(meta, did or name, known, errs)
        if kind == "module":
            m = MOD_ID.match(did)
            if not m:
                errs.append(f"{name}: id 「{did}」 — sb-mod-NN")
                continue
            stage, status = meta.get("stage"), str(meta.get("status") or "")
            if stage != int(m.group(1)) or stage not in STAGE_NAME:
                errs.append(f"{did}: stage {stage} 가 id 의 번호 · 1~6 과 맞지 않는다")
            if status not in ("outline", "full"):
                errs.append(f"{did}: status 는 outline | full")
            miss = [s for s in MOD_SECTIONS if s not in sec]
            if miss:
                errs.append(f"{did}: 본문 절 누락 — {', '.join(miss)}")
                continue
            lenses = [str(x) for x in (meta.get("math_lenses") or [])]
            bad = [x for x in lenses if x not in LENSES]
            if bad or not lenses:
                errs.append(f"{did}: math_lenses {bad or '없음'} — 허용: {', '.join(LENSES)}")
            labs = [str(x) for x in (meta.get("labs") or [])]
            if any(x not in LABS for x in labs):
                errs.append(f"{did}: labs — 허용: {', '.join(LABS)}")
            asks = [a.strip() for a in re.split(r"^###\s+질문.*$", sec["스스로 묻기"], flags=re.M)[1:] if a.strip()]
            refs = check_refs(sec["문헌"], did, 2 if status == "full" else 1, errs)
            if status == "full" and len(asks) < 3:
                errs.append(f"{did}: full 인데 「스스로 묻기」가 {len(asks)}개 — 3개 이상")
            if status == "full" and "**답**" not in sec["스스로 묻기"]:
                errs.append(f"{did}: full 인데 「스스로 묻기」에 답이 없다")
            modules.append({"id": did, "kind": "module", "stage": stage, "stageName": STAGE_NAME.get(stage, ""), "status": status,
                            "subtopic": str(meta.get("subtopic") or did), "lenses": lenses, "labs": labs, "minutes": meta.get("minutes"),
                            "genomicsLinks": genomics,
                            "updated": str(meta.get("updated") or meta.get("date") or ""), "views": views, "compares": compares, "links": links,
                            "asks": len(asks), "refs": len(refs), "sections": {k: sec.get(k, "") for k in MOD_SECTIONS}})
        elif kind == "case":
            if not CASE_ID.match(did):
                errs.append(f"{name}: id 「{did}」 — sb-case-NN")
                continue
            miss = [s for s in CASE_SECTIONS if s not in sec]
            if miss:
                errs.append(f"{did}: 본문 절 누락 — {', '.join(miss)}")
                continue
            key = str(meta.get("target_key") or "")
            if key and key not in tkeys:
                errs.append(f"{did}: target_key 「{key}」 가 targets.yaml 에 없다")
            for pdb in [str(p).upper() for p in (meta.get("pdb_ids") or [])]:
                if key and pdb not in tpdb.get(key, set()):
                    errs.append(f"{did}: pdb_ids 의 {pdb} 가 targets.yaml {key} 에 없다(등록부에 먼저 적는다)")
            for cid in [str(c) for c in (meta.get("concepts") or [])]:
                if cid not in concepts:
                    errs.append(f"{did}: concepts 의 「{cid}」 가 content/concepts 에 없다")
            check_refs(sec["문헌"], did, 2, errs)
            pdb_ids = [str(p).upper() for p in (meta.get("pdb_ids") or [])]
            _pdb_refs(sec["문헌"], did, pdb_ids, assets.get(key, {}), errs)
            cases.append({"id": did, "kind": "case", "subtopic": str(meta.get("subtopic") or did), "gene": str(meta.get("gene") or ""),
                          "uniprot": str(meta.get("uniprot") or ""), "targetKey": key or None,
                          "pdbIds": pdb_ids, "genomicsLinks": genomics,
                          "mutations": [str(x) for x in (meta.get("mutations") or [])], "drugs": [str(x) for x in (meta.get("drugs") or [])],
                          "concepts": [str(c) for c in (meta.get("concepts") or [])], "updated": str(meta.get("updated") or meta.get("date") or ""),
                          "views": views, "compares": compares, "links": links, "sections": {k: sec.get(k, "") for k in CASE_SECTIONS}})
        elif kind == "run":
            if not RUN_ID.match(did):
                errs.append(f"{name}: id 「{did}」 — sb-run-YYYY-NNNN")
                continue
            miss = [s for s in RUN_SECTIONS if s not in sec]
            if miss:
                errs.append(f"{did}: 본문 절 누락 — {', '.join(miss)}")
                continue
            tool = str(meta.get("tool") or "")
            if tool not in TOOLS:
                errs.append(f"{did}: tool 「{tool}」 — {' | '.join(TOOLS)}")
            key = str(meta.get("target_key") or "")
            if key and key not in tkeys:
                errs.append(f"{did}: target_key 「{key}」 가 targets.yaml 에 없다")
            asset = assets.get(f"run-{did}")
            if asset is None:
                errs.append(f"{did}: 구조 캐시(docs/assets/structbio/run-{did}.json)가 없다 — ingest_structbio_run.py 가 같이 만든다")
            else:
                for field, got in (("seq_len", asset["n"]), ("mean_plddt", asset["meanPlddt"]), ("ptm", asset["ptm"]), ("iptm", asset["iptm"])):
                    want = meta.get(field)
                    same = (want is None and got is None) or (isinstance(want, (int, float)) and isinstance(got, (int, float)) and abs(float(want) - float(got)) < 0.01)
                    if not same:
                        errs.append(f"{did}: {field} 가 캐시와 다르다(카드 {want!r} · 캐시 {got!r}) — 숫자는 ingest_structbio_run.py 만 적는다")
            thread = [{"who": "me" if w == "나" else "claude", "date": d} for w, d in TURN_RE.findall(sec["스레드"])]
            runs.append({"id": did, "kind": "run", "subtopic": str(meta.get("subtopic") or did), "tool": tool,
                         "target": str(meta.get("target") or ""), "targetKey": key or None, "seqLen": meta.get("seq_len"),
                         "meanPlddt": meta.get("mean_plddt"), "ptm": meta.get("ptm"), "iptm": meta.get("iptm"),
                         "notebook": meta.get("notebook"), "asset": f"run-{did}", "status": str(meta.get("status") or ""),
                         "updated": str(meta.get("updated") or meta.get("date") or ""), "thread": thread, "views": views,
                         "compares": compares, "links": links, "sections": {k: sec.get(k, "") for k in RUN_SECTIONS}})
        else:
            errs.append(f"{name}: kind 「{kind}」 — module | case | run")

    seen_stage = {m["stage"] for m in modules}
    for s in sorted(STAGE_NAME):
        if s not in seen_stage:
            errs.append(f"학습 모듈 {s}단계({STAGE_NAME[s]})가 없다")

    data = {
        "generated": today or dt.date.today().isoformat(),
        "stats": {"modules": len(modules), "full": sum(m["status"] == "full" for m in modules), "cases": len(cases), "runs": len(runs),
                  "targets": len(targets), "assets": len(assets),
                  "residues": sum(a["n"] for a in assets.values())},
        "modules": sorted(modules, key=lambda m: m["stage"]),
        "cases": sorted(cases, key=lambda c: c["id"]),
        "runs": sorted(runs, key=lambda r: r["id"], reverse=True),
        "targets": targets,
        "assets": dict(sorted(assets.items())),
        "lenses": list(LENSES),
    }
    return data, errs


def dump(data: dict[str, Any]) -> str:
    return ("// 자동 생성 — 손으로 고치지 않는다.\n"
            "// 원본: content/structbio/**  +  docs/assets/structbio/*.json  →  `python pipelines/export_structbio_web.py`로 재생성\n"
            "window.MEDKOS_STRUCTBIO = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--check", action="store_true", help="검증만 한다(파일을 쓰지 않는다)")
    a = ap.parse_args()
    data, errs = build()
    if errs:
        print(f"구조생물학 계약 오류 {len(errs)}건:")
        for e in errs[:40]:
            print(f"  - {e}")
        if len(errs) > 40:
            print(f"  … 외 {len(errs) - 40}건")
        return 1
    s = data["stats"]
    if a.check:
        print(f"구조생물학 검증 통과 (모듈 {s['modules']}(full {s['full']}) · 케이스 {s['cases']} · 실행 로그 {s['runs']} · 표적 {s['targets']} · 캐시 {s['assets']})")
        return 0
    OUT.write_text(dump(data), encoding="utf-8", newline="\n")
    kb = OUT.stat().st_size / 1024
    print(f"생성: {OUT.relative_to(ROOT)} (모듈 {s['modules']}(full {s['full']}) · 케이스 {s['cases']} · 실행 로그 {s['runs']} · 캐시 {s['assets']} · 잔기 {s['residues']} · {kb:.0f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
