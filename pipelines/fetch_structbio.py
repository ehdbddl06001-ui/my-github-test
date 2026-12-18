#!/usr/bin/env python3
"""fetch_structbio.py — 표적 등록부(content/structbio/targets.yaml)의 단백질 구조를 받아 가벼운 3D 캐시로 만든다.

  python pipelines/fetch_structbio.py                 # 전부(AlphaFold DB · RCSB PDB 에 실제로 요청한다)
  python pipelines/fetch_structbio.py --only kras     # 표적 하나
  python pipelines/fetch_structbio.py --fixture DIR   # 오프라인 — DIR 안의 파일만 읽는다(시험 · 외부망이 막힌 곳)
  python pipelines/fetch_structbio.py --strict        # 표적 하나라도 실패하면 exit 1

무엇을 만드나 — docs/assets/structbio/
  <key>.json            AlphaFold DB 예측 모델: Cα 좌표 · 2차 구조 · 잔기별 pLDDT · PAE 32×32 · 부위 · RCSB 실험 구조 메타데이터
  <key>-<pdb>.json      등록부 structures 에 적은 실험 구조의 사슬 하나: Cα 좌표 · 2차 구조 · B-factor · 리간드 원자 · UniProt 서열과 다른 잔기
  표적 하나가 40 KB 를 넘지 않게 좌표는 0.1 Å, pLDDT 는 정수로 줄인다(브라우저가 CDN 없이 바로 그린다).

지키는 것
  · 값은 받은 파일에서만 나온다 — pLDDT 는 모델 파일의 B_iso 칸, PAE 는 PAE JSON, 해상도 · 문헌은 RCSB 응답. 모르는 값은 null 이다.
  · 요청이 실패하면 그 표적의 **기존 캐시를 건드리지 않는다**(빈 값 · 0 으로 덮어쓰지 않는다). 경고를 찍고, 전부 실패하면 exit 1.
    (test_landmark.py 가 막는 것과 같은 사고: 장애가 「바뀐 것 없음」으로 위장되는 것)
  · 등록부의 부위(sites)는 res 번호의 잔기 글자(aa)가 받은 서열과 같아야 한다 — 다르면 그 표적을 쓰지 않는다.
  · 내용이 그대로면 파일을 다시 쓰지 않는다(fetchedAt 만 바뀐 커밋을 만들지 않는다).

이 파일의 파서(parse_cif · parse_pdb · ss_from_ca · downsample_pae · make_bundle)는 ingest_structbio_run.py 도 같이 쓴다.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import math
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Callable

import yaml

ROOT = Path(__file__).resolve().parent.parent
TARGETS = ROOT / "content" / "structbio" / "targets.yaml"
OUT = ROOT / "docs" / "assets" / "structbio"

AFDB_API = "https://alphafold.ebi.ac.uk/api/prediction/{uniprot}"
RCSB_ENTRY = "https://data.rcsb.org/rest/v1/core/entry/{pdb}"
RCSB_FILE = "https://files.rcsb.org/download/{pdb}.cif"
UA = "medkos-structbio/1.0 (+https://github.com/; educational, weekly sync)"
TIMEOUT = 60

MAX_BYTES = 40_000          # 표적 하나의 목표 상한
PAE_SIZE = 32
KEY_RE = re.compile(r"^[a-z][a-z0-9]{1,15}$")
UNIPROT_RE = re.compile(r"^(?:[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9](?:[A-Z][A-Z0-9]{2}[0-9]){1,2})$")
PDB_RE = re.compile(r"^[0-9][A-Za-z0-9]{3}$")
SITE_KINDS = ("mutation", "active", "pocket", "motif")

AA3 = {"ALA": "A", "ARG": "R", "ASN": "N", "ASP": "D", "CYS": "C", "GLN": "Q", "GLU": "E", "GLY": "G", "HIS": "H", "ILE": "I",
       "LEU": "L", "LYS": "K", "MET": "M", "PHE": "F", "PRO": "P", "SER": "S", "THR": "T", "TRP": "W", "TYR": "Y", "VAL": "V",
       "MSE": "M", "SEC": "U", "PYL": "O"}


class FetchError(RuntimeError):
    """받지 못했다 · 받은 것이 기대한 꼴이 아니다 — 이 표적은 쓰지 않는다."""


# ───────────────────────── 파일 읽기(순수 함수) ─────────────────────────
_TOK = re.compile(r"""'((?:[^']|'(?=\S))*)'(?=\s|$)|"((?:[^"]|"(?=\S))*)"(?=\s|$)|(\S+)""")


def _tokens(line: str) -> list[str]:
    return [a if a else (b if b else c) for a, b, c in _TOK.findall(line)]


def cif_tables(text: str, wanted: tuple[str, ...]) -> dict[str, list[dict[str, str]]]:
    """mmCIF 에서 필요한 범주만 표로 읽는다(loop_ 꼴과 한 줄 꼴 둘 다). 여러 줄 글(;…;)이 든 범주는 쓰지 않는다."""
    out: dict[str, list[dict[str, str]]] = {c: [] for c in wanted}
    lines = text.splitlines()
    i, n = 0, len(lines)
    single: dict[str, dict[str, str]] = {}
    while i < n:
        ln = lines[i].strip()
        if ln == "loop_":
            i += 1
            heads: list[str] = []
            while i < n and lines[i].lstrip().startswith("_"):
                heads.append(lines[i].strip().split()[0])
                i += 1
            cat = heads[0].split(".")[0] if heads else ""
            keep = cat in out
            cols = [h.split(".", 1)[1] for h in heads] if keep else []
            while i < n:
                row = lines[i]
                s = row.strip()
                if not s or s == "#" or s == "loop_" or s.startswith(("_", "data_")):
                    break
                if keep and not s.startswith(";"):
                    tok = _tokens(row)
                    if len(tok) == len(cols):
                        out[cat].append(dict(zip(cols, tok)))
                i += 1
            continue
        if ln.startswith("_"):
            tok = _tokens(ln)
            if len(tok) == 2 and "." in tok[0]:
                cat, col = tok[0].split(".", 1)
                if cat in out:
                    single.setdefault(cat, {})[col] = tok[1]
        i += 1
    for cat, row in single.items():
        if not out[cat]:
            out[cat].append(row)
    return out


def _num(v: Any) -> float | None:
    try:
        f = float(v)
    except (TypeError, ValueError):
        return None
    return f if math.isfinite(f) else None


def parse_cif(text: str, chain: str | None = None, ligands: tuple[str, ...] = ()) -> dict[str, Any]:
    """mmCIF → 사슬 하나의 Cα 자취. chain 이 None 이면 처음 나오는 사슬. 모형 1 · 첫 대체 위치만 쓴다."""
    t = cif_tables(text, ("_atom_site", "_struct_conf", "_struct_sheet_range"))
    atoms = t["_atom_site"]
    if not atoms:
        raise FetchError("mmCIF 에 _atom_site 가 없다")
    model = atoms[0].get("pdbx_PDB_model_num", "1")
    res: list[dict[str, Any]] = []
    lig: dict[str, list[list[float]]] = {}
    seen: set[tuple[str, str]] = set()
    for a in atoms:
        if a.get("pdbx_PDB_model_num", model) != model:
            continue
        ch = a.get("auth_asym_id") or a.get("label_asym_id") or ""
        if chain is None and a.get("group_PDB") == "ATOM":
            chain = ch
        if ch != chain:
            continue
        if a.get("label_alt_id", ".") not in (".", "?", "A", "1"):
            continue
        xyz = [_num(a.get("Cartn_x")), _num(a.get("Cartn_y")), _num(a.get("Cartn_z"))]
        if None in xyz:
            continue
        comp = a.get("auth_comp_id") or a.get("label_comp_id") or ""
        if a.get("group_PDB") == "HETATM" and comp not in AA3:
            if comp in ligands and a.get("type_symbol", "").upper() != "H":
                lig.setdefault(comp, []).append(xyz)   # type: ignore[arg-type]
            continue
        if a.get("label_atom_id") != "CA" or comp not in AA3:
            continue
        num = a.get("auth_seq_id") or a.get("label_seq_id") or ""
        key = (num, a.get("pdbx_PDB_ins_code", "?"))
        if key in seen or not re.fullmatch(r"-?\d+", num):
            continue
        seen.add(key)
        res.append({"num": int(num), "aa": AA3[comp], "xyz": xyz, "b": _num(a.get("B_iso_or_equiv"))})
    if not res:
        raise FetchError(f"사슬 {chain!r} 에 Cα 가 없다")
    ss = {}
    for r in t["_struct_conf"]:
        if (r.get("beg_auth_asym_id") or r.get("beg_label_asym_id")) != chain:
            continue
        kind = "H" if str(r.get("conf_type_id", "")).upper().startswith("HELX") else "E" if str(r.get("conf_type_id", "")).upper().startswith("STRN") else ""
        if kind:
            _mark(ss, r.get("beg_auth_seq_id") or r.get("beg_label_seq_id"), r.get("end_auth_seq_id") or r.get("end_label_seq_id"), kind)
    for r in t["_struct_sheet_range"]:
        if (r.get("beg_auth_asym_id") or r.get("beg_label_asym_id")) == chain:
            _mark(ss, r.get("beg_auth_seq_id") or r.get("beg_label_seq_id"), r.get("end_auth_seq_id") or r.get("end_label_seq_id"), "E")
    return _trace(res, ss, chain or "", lig)


def _mark(ss: dict[int, str], beg: Any, end: Any, kind: str) -> None:
    try:
        b, e = int(beg), int(end)
    except (TypeError, ValueError):
        return
    for k in range(b, e + 1):
        ss[k] = kind


def parse_pdb(text: str, chain: str | None = None, ligands: tuple[str, ...] = ()) -> dict[str, Any]:
    """PDB 형식(ColabFold · RFdiffusion 출력) → 사슬 하나의 Cα 자취. 첫 MODEL 만."""
    res: list[dict[str, Any]] = []
    lig: dict[str, list[list[float]]] = {}
    ss: dict[int, str] = {}
    seen: set[str] = set()
    for ln in text.splitlines():
        rec = ln[:6].strip()
        if rec == "ENDMDL":
            break
        if rec == "HELIX" and len(ln) >= 37:
            if chain is None or ln[19] == chain:
                _mark(ss, ln[21:25], ln[33:37], "H")
        elif rec == "SHEET" and len(ln) >= 37:
            if chain is None or ln[21] == chain:
                _mark(ss, ln[22:26], ln[33:37], "E")
        elif rec in ("ATOM", "HETATM") and len(ln) >= 54:
            ch = ln[21]
            if chain is None and rec == "ATOM":
                chain = ch
            if ch != chain or ln[16] not in (" ", "A", "1"):
                continue
            comp = ln[17:20].strip()
            xyz = [_num(ln[30:38]), _num(ln[38:46]), _num(ln[46:54])]
            if None in xyz:
                continue
            if rec == "HETATM" and comp not in AA3:
                if comp in ligands and ln[76:78].strip().upper() != "H":
                    lig.setdefault(comp, []).append(xyz)   # type: ignore[arg-type]
                continue
            if ln[12:16].strip() != "CA" or comp not in AA3:
                continue
            key = ln[22:27]
            if key in seen:
                continue
            seen.add(key)
            res.append({"num": int(ln[22:26]), "aa": AA3[comp], "xyz": xyz, "b": _num(ln[60:66]) if len(ln) >= 66 else None})
    if not res:
        raise FetchError(f"사슬 {chain!r} 에 Cα 가 없다")
    return _trace(res, ss, chain or "", lig)


def _trace(res: list[dict[str, Any]], ss: dict[int, str], chain: str, lig: dict[str, list[list[float]]]) -> dict[str, Any]:
    ca = [r["xyz"] for r in res]
    from_file = bool(ss)
    s = "".join(ss.get(r["num"], "C") for r in res) if from_file else ss_from_ca(ca)
    return {"chain": chain, "nums": [r["num"] for r in res], "seq": "".join(r["aa"] for r in res), "ca": ca,
            "b": [r["b"] for r in res], "ss": s, "ssSource": "file" if from_file else "ca-geometry", "ligands": lig}


def parse_structure(text: str, name: str = "", chain: str | None = None, ligands: tuple[str, ...] = ()) -> dict[str, Any]:
    """파일 이름 · 내용으로 mmCIF 인지 PDB 인지 가려 읽는다."""
    is_cif = name.lower().endswith((".cif", ".mmcif")) or text.lstrip().startswith("data_")
    return (parse_cif if is_cif else parse_pdb)(text, chain, ligands)


def _dist(a: list[float], b: list[float]) -> float:
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)


def ss_from_ca(ca: list[list[float]]) -> str:
    """Cα 사이 거리만으로 2차 구조를 어림한다(파일에 2차 구조 기록이 없을 때).

    나선은 i→i+2 ≈ 5.4 Å · i→i+3 ≈ 5.0 Å · i→i+4 ≈ 6.2 Å 로 접혀 있고, 가닥은 6.4 · 9.8 · 12.4 Å 쯤으로 펴져 있다.
    다섯 잔기 창이 그 범위에 들면 표시하고, 나선은 4 잔기 · 가닥은 3 잔기보다 짧은 토막은 버린다. DSSP 가 아니라 어림이다.
    """
    n = len(ca)
    mark = ["C"] * n
    for i in range(n - 4):
        d2, d3, d4 = _dist(ca[i], ca[i + 2]), _dist(ca[i], ca[i + 3]), _dist(ca[i], ca[i + 4])
        if 4.9 <= d2 <= 6.1 and 4.3 <= d3 <= 6.0 and 5.4 <= d4 <= 7.0:
            for k in range(i, i + 5):
                mark[k] = "H"
        elif 6.0 <= d2 <= 7.4 and 8.8 <= d3 <= 11.0 and 11.0 <= d4 <= 14.0:
            for k in range(i, i + 5):
                if mark[k] != "H":
                    mark[k] = "E"
    out, i = mark[:], 0
    while i < n:
        j = i
        while j < n and mark[j] == mark[i]:
            j += 1
        if (mark[i] == "H" and j - i < 4) or (mark[i] == "E" and j - i < 3):
            for k in range(i, j):
                out[k] = "C"
        i = j
    return "".join(out)


def parse_pae(obj: Any) -> tuple[list[list[float]], float | None]:
    """PAE JSON → (N×N 행렬, 최댓값). AlphaFold DB([{predicted_aligned_error, max_…}]) · ColabFold({pae, max_pae}) · 행렬 그대로."""
    if isinstance(obj, list) and obj and isinstance(obj[0], dict):
        obj = obj[0]
    mx = None
    if isinstance(obj, dict):
        mx = _num(obj.get("max_predicted_aligned_error", obj.get("max_pae")))
        obj = obj.get("predicted_aligned_error", obj.get("pae"))
    if not (isinstance(obj, list) and obj and isinstance(obj[0], list) and all(len(r) == len(obj) for r in obj)):
        raise FetchError("PAE 가 N×N 행렬이 아니다")
    return obj, mx


def downsample_pae(mat: list[list[float]], size: int = PAE_SIZE) -> dict[str, Any]:
    """N×N PAE 를 size×size 로 줄인다 — 칸마다 그 구간의 평균. N 이 size 보다 작으면 그대로."""
    n = len(mat)
    s = min(size, n)
    cut = [k * n // s for k in range(s + 1)]
    vals = []
    for a in range(s):
        for b in range(s):
            tot, cnt = 0.0, 0
            for i in range(cut[a], cut[a + 1]):
                row = mat[i]
                for j in range(cut[b], cut[b + 1]):
                    tot += row[j]
                    cnt += 1
            vals.append(round(tot / cnt, 1))
    flat = [v for row in mat for v in row]
    return {"size": s, "n": n, "max": round(max(flat), 2), "mean": round(sum(flat) / len(flat), 2), "values": vals}


def plddt_stats(pl: list[float]) -> dict[str, Any]:
    n = len(pl)
    return {"meanPlddt": round(sum(pl) / n, 2),
            "plddtFrac": {"vh": round(sum(v > 90 for v in pl) / n, 3), "h": round(sum(70 < v <= 90 for v in pl) / n, 3),
                          "l": round(sum(50 < v <= 70 for v in pl) / n, 3), "vl": round(sum(v <= 50 for v in pl) / n, 3)}}


def center(ca: list[list[float]], extra: list[list[list[float]]] | None = None) -> tuple[list[list[float]], list[list[list[float]]]]:
    """무게중심을 원점으로 옮기고 0.1 Å 로 줄인다. extra(리간드 원자 묶음)도 같은 만큼 옮긴다."""
    n = len(ca)
    c = [sum(p[k] for p in ca) / n for k in range(3)]
    mv = lambda p: [round(p[0] - c[0], 1), round(p[1] - c[1], 1), round(p[2] - c[2], 1)]   # noqa: E731
    return [mv(p) for p in ca], [[mv(p) for p in grp] for grp in (extra or [])]


def infer_offset(nums: list[int], seq: str, ref: str, span: int = 60) -> tuple[int, float]:
    """실험 구조의 잔기 번호를 UniProt 서열 번호로 옮길 덧셈값. 같은 글자가 가장 많이 겹치는 값을 고른다(없으면 0)."""
    best, hit = 0, -1
    for off in sorted(range(-span, span + 1), key=lambda o: (abs(o), o)):
        k = sum(1 for n, a in zip(nums, seq) if 1 <= n + off <= len(ref) and ref[n + off - 1] == a)
        if k > hit:
            best, hit = off, k
    return best, round(hit / len(seq), 3)


def check_sites(sites: list[dict[str, Any]], seq: str, where: str) -> list[dict[str, Any]]:
    out = []
    for s in sites or []:
        res, aa, kind = s.get("res"), str(s.get("aa") or ""), str(s.get("kind") or "")
        if not isinstance(res, int) or not (1 <= res <= len(seq)):
            raise FetchError(f"{where}: 부위 번호 {res!r} 가 서열 길이({len(seq)}) 밖이다")
        if seq[res - 1] != aa:
            raise FetchError(f"{where}: 부위 {aa}{res} — 받은 서열의 {res}번은 {seq[res - 1]} 다(등록부의 번호 · 글자를 확인)")
        if kind not in SITE_KINDS:
            raise FetchError(f"{where}: 부위 kind 「{kind}」 — {' | '.join(SITE_KINDS)}")
        out.append({"res": res, "aa": aa, "label": str(s.get("label") or f"{aa}{res}"), "kind": kind})
    return out


def dump(obj: dict[str, Any]) -> str:
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n"


def same_but_date(path: Path, obj: dict[str, Any]) -> bool:
    """이미 있는 캐시와 fetchedAt 말고는 같은가."""
    try:
        old = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    a, b = dict(old), dict(obj)
    a.pop("fetchedAt", None)
    b.pop("fetchedAt", None)
    return a == b


# ───────────────────────── 받아 오기 ─────────────────────────
def http_get(url: str) -> bytes:
    rq = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    try:
        with urllib.request.urlopen(rq, timeout=TIMEOUT) as r:
            data = r.read()
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        raise FetchError(f"요청 실패 {url} — {e}") from e
    if not data:
        raise FetchError(f"빈 응답 {url}")
    return data


def fixture_get(folder: Path) -> Callable[[str], bytes]:
    """오프라인 — URL 을 DIR/<호스트 종류>/<마지막 경로 조각> 파일로 바꿔 읽는다.
    alphafold.ebi.ac.uk → afdb/ · data.rcsb.org → rcsb/(<PDB>.json) · files.rcsb.org → rcsb/(<PDB>.cif). API 응답은 <UniProt>.json."""
    def get(url: str) -> bytes:
        u = urllib.parse.urlparse(url)
        name = u.path.rstrip("/").rsplit("/", 1)[-1]
        sub = "afdb" if "alphafold" in u.netloc else "rcsb"
        if "/api/prediction/" in u.path or u.netloc.startswith("data.rcsb"):
            name += ".json"
        p = folder / sub / name
        if not p.exists():
            raise FetchError(f"픽스처 없음 {p}")
        data = p.read_bytes()
        if not data:
            raise FetchError(f"빈 픽스처 {p}")
        return data
    return get


def _json(data: bytes, what: str) -> Any:
    try:
        return json.loads(data.decode("utf-8"))
    except (UnicodeDecodeError, ValueError) as e:
        raise FetchError(f"{what}: JSON 이 아니다 — {e}") from e


def rcsb_meta(get: Callable[[str], bytes], pdb: str) -> dict[str, Any]:
    r = _json(get(RCSB_ENTRY.format(pdb=pdb.upper())), f"RCSB {pdb}")
    if not isinstance(r, dict) or "struct" not in r:
        raise FetchError(f"RCSB {pdb}: struct 가 없는 응답")
    cit = r.get("rcsb_primary_citation") or {}
    res = (r.get("rcsb_entry_info") or {}).get("resolution_combined") or []
    pmid = cit.get("pdbx_database_id_PubMed")
    return {"id": pdb.upper(), "title": str(r["struct"].get("title") or ""),
            "method": str(((r.get("exptl") or [{}])[0]).get("method") or ""),
            "resolution": _num(res[0]) if res else None,
            "released": str((r.get("rcsb_accession_info") or {}).get("initial_release_date") or "")[:10],
            "pmid": str(pmid) if pmid else None, "doi": cit.get("pdbx_database_id_DOI") or None}


def make_bundle(key: str, tr: dict[str, Any], *, plddt: list[float] | None, pae: list[list[float]] | None, extra: dict[str, Any]) -> dict[str, Any]:
    """읽은 자취 → 화면이 쓰는 캐시 한 장. plddt · pae 가 없으면 null 로 둔다(지어내지 않는다)."""
    lig_keys = sorted(tr["ligands"])
    ca, ligs = center(tr["ca"], [tr["ligands"][k] for k in lig_keys])
    b: dict[str, Any] = {"key": key}
    b.update(extra)
    b.update({"n": len(ca), "seq": tr["seq"], "ca": ca, "ss": tr["ss"], "ssSource": tr["ssSource"]})
    if plddt is not None:
        b.update(plddt_stats(plddt))
        b["plddt"] = [int(round(v)) for v in plddt]
    else:
        b.update({"meanPlddt": None, "plddt": None})
    b["paeGrid"] = downsample_pae(pae) if pae is not None else None
    if lig_keys:
        b["ligands"] = [{"comp": k, "atoms": a} for k, a in zip(lig_keys, ligs)]
    return b


def channel_annotations(record, gene, accession, seq):
    """Reviewed UniProt canonical ranges only. Never guess pore positions from a helix."""
    if (record.get("primaryAccession") != accession or
            not any(g.get("geneName", {}).get("value") == gene for g in record.get("genes", [])) or
            record.get("sequence", {}).get("value") != seq):
        raise FetchError(f"{gene}: UniProt 서열 또는 표적 불일치")
    domains = []
    for feat in record.get("features", []):
        desc = feat.get("description", "").lower()
        kind = feat.get("type")
        if "pore" in desc and kind in ("Region", "Intramembrane", "Domain"):
            label = "pore"
        elif kind == "Transmembrane":
            label = "transmembrane"
        elif kind == "Topological domain" and desc == "cytoplasmic":
            label = "cytoplasmic"
        else:
            continue
        loc = feat["location"]
        if any(loc[end].get("modifier") != "EXACT" for end in ("start", "end")):
            continue
        a, b = loc["start"]["value"], loc["end"]["value"]
        if not 1 <= a <= b <= len(seq):
            raise FetchError(f"{gene}: 도메인 범위 오류")
        domains.append({"start": a, "end": b, "domain": label})
    refs = {r["id"]: r for r in record.get("uniProtKBCrossReferences", [])
            if r.get("database") == "PDB" and PDB_RE.fullmatch(r.get("id", ""))}
    return domains, sorted(refs, key=lambda i: pdb_rank(refs[i], len(seq)) + (i,))[:PDB_PICKS]


PDB_PICKS = 2
_CHAIN_SPAN = re.compile(r"=(\d+)-(\d+)")
_RESOLUTION = re.compile(r"(\d+(?:\.\d+)?)\s*A\b")


def pdb_rank(ref: dict[str, Any], length: int) -> tuple[int, int, float]:
    """UniProt 의 PDB 교차참조 한 줄 → 정렬 열쇠. 단백질을 넓게 덮는 구조가 먼저, 같으면 해상도가 좋은 것.

    전에는 ID 알파벳순 앞 2개를 골라 조각 구조가 잡혔다(2026-12-18 실측: KCNH2 → 1BYW N말단 도메인 · 1UJL 연결 고리
    펩타이드, SCN5A → 2KBI · 2L53 C말단 조각). UniProt 이 적어 둔 범위("A/B=1-393")만 쓴다 — 구조 파일을 열어 보지 않는다.
    """
    props = {p.get("key"): str(p.get("value") or "") for p in ref.get("properties") or []}
    covered: set[int] = set()
    for a, b in _CHAIN_SPAN.findall(props.get("Chains", "")):
        covered.update(range(max(1, int(a)), min(length, int(b)) + 1))
    res = _RESOLUTION.match(props.get("Resolution", ""))
    return (-len(covered), 0 if res else 1, float(res.group(1)) if res else 0.0)

def build_target(key: str, t: dict[str, Any], get: Callable[[str], bytes], today: str) -> dict[str, dict[str, Any]]:
    """표적 하나 → { 파일 이름: 캐시 }. 무엇이든 어긋나면 FetchError — 부르는 쪽이 기존 캐시를 그대로 둔다."""
    uniprot = str(t.get("uniprot") or "")
    if not KEY_RE.match(key) or not UNIPROT_RE.match(uniprot):
        raise FetchError(f"{key}: key · uniprot 형식")
    pdb_ids = [str(p).upper() for p in (t.get("pdb_ids") or [])]
    if any(not PDB_RE.match(p) for p in pdb_ids):
        raise FetchError(f"{key}: pdb_ids 형식 {pdb_ids}")

    api = _json(get(AFDB_API.format(uniprot=uniprot)), f"AlphaFold DB {uniprot}")
    entry = next((e for e in api if isinstance(e, dict) and e.get("entryId") == f"AF-{uniprot}-F1"), None) if isinstance(api, list) else None
    if not entry or not entry.get("cifUrl") or not entry.get("paeDocUrl"):
        raise FetchError(f"{key}: AlphaFold DB 에 AF-{uniprot}-F1 이 없다")
    tr = parse_cif(get(entry["cifUrl"]).decode("utf-8"))
    seq = str(entry.get("sequence") or entry.get("uniprotSequence") or "")
    if tr["seq"] != seq or tr["nums"] != list(range(1, len(seq) + 1)):
        raise FetchError(f"{key}: 모델의 잔기({len(tr['seq'])})가 API 서열({len(seq)})과 다르다")
    if any(v is None or not (0 <= v <= 100) for v in tr["b"]):
        raise FetchError(f"{key}: pLDDT(B_iso)가 0~100 밖이거나 비었다")
    pae, _ = parse_pae(_json(get(entry["paeDocUrl"]), f"PAE {uniprot}"))
    if len(pae) != len(seq):
        raise FetchError(f"{key}: PAE 크기({len(pae)})가 서열 길이({len(seq)})와 다르다")
    sites = check_sites(t.get("sites") or [], seq, key)
    domains = []
    if t.get("domains"):
        record = _json(get(f"https://rest.uniprot.org/uniprotkb/{uniprot}.json"), "UniProt")
        domains, refs = channel_annotations(record, t["gene"], uniprot, seq)
        pdb_ids = list(dict.fromkeys(pdb_ids + refs))
        sites.extend(check_sites([{"res": d["start"], "aa": seq[d["start"]-1], "kind": "motif",
                                   "label": f"{d['domain']} {d['start']}–{d['end']}"} for d in domains], seq, key))
    metas = [rcsb_meta(get, p) for p in pdb_ids]

    out: dict[str, dict[str, Any]] = {}
    names = {str(k): str(v) for k, v in (t.get("ligand_names") or {}).items()}
    structs = []
    for s in t.get("structures") or []:
        pdb, chain = str(s.get("pdb") or "").upper(), str(s.get("chain") or "")
        if pdb not in pdb_ids:
            raise FetchError(f"{key}: structures 의 {pdb} 가 pdb_ids 에 없다")
        want = tuple(str(x) for x in (s.get("ligands") or []))
        et = parse_cif(get(RCSB_FILE.format(pdb=pdb)).decode("utf-8"), chain or None, want)
        off, ident = infer_offset(et["nums"], et["seq"], seq)
        if ident < 0.9:
            raise FetchError(f"{key}: {pdb} 사슬 {chain} 이 UniProt 서열과 {ident:.0%} 만 겹친다")
        missing = [c for c in want if c not in et["ligands"]]
        if missing:
            raise FetchError(f"{key}: {pdb} 사슬 {chain} 에 리간드 {missing} 가 없다")
        res = [n + off for n in et["nums"]]
        diffs = [f"{seq[r - 1]}{r}{a}" for r, a in zip(res, et["seq"]) if 1 <= r <= len(seq) and seq[r - 1] != a]
        meta = next(m for m in metas if m["id"] == pdb)
        name = f"{key}-{pdb.lower()}"
        eb = make_bundle(name, et, plddt=None, pae=None, extra={
            "target": key, "uniprot": uniprot, "pdbId": pdb, "source": "rcsb", "version": None, "fetchedAt": today,
            "title": meta["title"], "method": meta["method"], "resolution": meta["resolution"], "released": meta["released"],
            "label": str(s.get("label") or ""), "chain": et["chain"], "authOffset": off, "identity": ident, "diffs": diffs, "res": res})
        eb["bfac"] = [None if v is None else int(round(v)) for v in et["b"]]
        for lg in eb.get("ligands", []):
            lg["name"] = names.get(lg["comp"], lg["comp"])
        eb["sites"] = [x for x in sites if x["res"] in set(res)]
        out[name + ".json"] = eb
        structs.append({"asset": name + ".json", "pdb": pdb, "chain": et["chain"], "label": eb["label"], "n": eb["n"], "diffs": diffs,
                        "ligands": [lg["comp"] for lg in eb.get("ligands", [])]})

    main = make_bundle(key, tr, plddt=[float(v) for v in tr["b"]], pae=pae, extra={
        "uniprot": uniprot, "pdbId": pdb_ids[0] if pdb_ids else None, "source": "afdb", "version": entry.get("latestVersion"),
        "fetchedAt": today, "entryId": entry["entryId"], "name": str(entry.get("uniprotDescription") or ""), "gene": str(entry.get("gene") or ""),
        "organism": str(entry.get("organismScientificName") or ""), "modelCreated": str(entry.get("modelCreatedDate") or "")[:10],
        "globalMetric": _num(entry.get("globalMetricValue"))})
    main["sites"] = sites
    if domains:
        main["domains"] = domains
    main["pdb"] = metas
    main["structures"] = structs
    out = {key + ".json": main, **out}
    for name, b in out.items():
        size = len(dump(b).encode("utf-8"))
        limit = 128_000 if t.get("domains") else MAX_BYTES  # 긴 이온채널, 지연 로딩
        if size > limit:
            raise FetchError(f"{name}: {size} 바이트 — 목표 {limit} 를 넘는다")
    return out


def load_targets(path: Path = TARGETS) -> dict[str, dict[str, Any]]:
    data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    targets = data.get("targets")
    if not isinstance(targets, dict) or not targets:
        raise FetchError(f"{path}: targets 가 비었다")
    return {str(k): (v or {}) for k, v in targets.items()}


def run(targets: dict[str, dict[str, Any]], get: Callable[[str], bytes], out_dir: Path, today: str, dry: bool = False) -> tuple[list[str], list[str], list[str]]:
    """→ (바뀐 파일, 그대로인 파일, 실패한 표적). 실패한 표적의 캐시는 건드리지 않는다."""
    changed, kept, failed = [], [], []
    for key in sorted(targets):
        try:
            files = build_target(key, targets[key], get, today)
        except FetchError as e:
            failed.append(key)
            print(f"::warning::structbio {key} 실패 — 기존 캐시를 그대로 둔다: {e}")
            continue
        for name, b in files.items():
            p = out_dir / name
            if same_but_date(p, b):
                kept.append(name)
                continue
            changed.append(name)
            if not dry:
                out_dir.mkdir(parents=True, exist_ok=True)
                p.write_text(dump(b), encoding="utf-8", newline="\n")
        m = files[key + ".json"]
        print(f"  ok  {key}: {m['n']} 잔기 · 평균 pLDDT {m['meanPlddt']} · AFDB v{m['version']} · 실험 구조 {len(m['pdb'])}건(좌표 {len(m['structures'])})")
    return changed, kept, failed


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--only", help="쉼표로 나눈 표적 key")
    ap.add_argument("--fixture", help="오프라인 픽스처 폴더(afdb/ · rcsb/)")
    ap.add_argument("--targets", default=str(TARGETS))
    ap.add_argument("--out", default=str(OUT))
    ap.add_argument("--date", help="fetchedAt 에 적을 날짜(기본: 오늘 UTC)")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--strict", action="store_true", help="표적 하나라도 실패하면 exit 1")
    a = ap.parse_args()
    try:
        targets = load_targets(Path(a.targets))
    except (OSError, yaml.YAMLError, FetchError) as e:
        print(f"등록부를 읽지 못했다: {e}", file=sys.stderr)
        return 2
    if a.only:
        want = [k.strip() for k in a.only.split(",") if k.strip()]
        unknown = [k for k in want if k not in targets]
        if unknown:
            print(f"등록부에 없는 표적: {unknown}", file=sys.stderr)
            return 2
        targets = {k: targets[k] for k in want}
    get = fixture_get(Path(a.fixture)) if a.fixture else http_get
    today = a.date or dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")
    changed, kept, failed = run(targets, get, Path(a.out), today, a.dry_run)
    print(f"구조 캐시: 바뀜 {len(changed)} · 그대로 {len(kept)} · 실패 {len(failed)}/{len(targets)}" + (f" — 실패: {', '.join(failed)}" if failed else ""))
    if failed and (len(failed) == len(targets) or a.strict):
        print("구조를 받지 못했다 — 「바뀐 것 없음」이 아니라 수집 실패다.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
