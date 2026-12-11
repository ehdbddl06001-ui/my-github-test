#!/usr/bin/env python3
"""ingest_structbio_run.py — 내가 돌린 구조 예측 결과(ColabFold · AlphaFold Server · RoseTTAFold · ESMFold · RFdiffusion)를 실행 로그 카드로 들인다.

  python pipelines/ingest_structbio_run.py --tool colabfold --target "KRAS G12C" \
      --structure kras_unrelaxed_rank_001.pdb --scores kras_scores_rank_001.json [--pae kras_predicted_aligned_error_v1.json] \
      [--target-key kras] [--notebook notebooks/structbio_colabfold.ipynb] [--date 2026-12-11] [--note "MSA 는 MMseqs2 서버"]

만드는 것
  docs/assets/structbio/run-<id>.json            가벼운 3D 캐시(표적 캐시와 같은 꼴, source = "run")
  content/structbio/runs/sb-run-YYYY-NNNN.md     실행 로그 카드(type structbio · kind run) — 실측 지표 표 + 빈 스레드

왜 스크립트인가 — pLDDT · pTM · ipTM · PAE 는 **받은 파일에서 셈한 값만** 카드에 적는다. 사람도 Claude 도 이 숫자를 손으로 쓰지 않는다.
파일에 없는 값은 `null`(본문에는 「기록 없음」)이다. 같은 입력 · 같은 날짜 · 같은 id 면 한 글자도 다르지 않은 결과가 나온다.
RFdiffusion 의 뼈대 PDB 는 B-factor 칸이 pLDDT 가 아니므로 pLDDT 를 읽지 않는다.

점수 파일 꼴(있는 열쇠만 읽는다)
  ColabFold `*_scores_rank_*.json`           plddt[] · ptm · iptm · pae[][] · max_pae
  AlphaFold Server `*_summary_confidences_*.json`   ptm · iptm · ranking_score · fraction_disordered · has_clash (pLDDT 는 구조 파일의 B_iso 에서)
  노트북이 쓴 `result.json`                 위 열쇠 + tool · sequence · settings{}
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))

import fetch_structbio as F  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
RUNS = ROOT / "content" / "structbio" / "runs"
ASSETS = ROOT / "docs" / "assets" / "structbio"
TOOLS = ("colabfold", "af3", "rosettafold", "rfdiffusion", "esmfold")
TOOL_NAME = {"colabfold": "ColabFold(AlphaFold2 + MMseqs2)", "af3": "AlphaFold Server(AlphaFold 3)", "rosettafold": "RoseTTAFold",
             "rfdiffusion": "RFdiffusion(뼈대 설계)", "esmfold": "ESMFold"}
NO_PLDDT = ("rfdiffusion",)          # 구조 파일의 B-factor 칸이 pLDDT 가 아닌 도구
RUN_ID = re.compile(r"^sb-run-(\d{4})-(\d{4})$")
MAX_SEQ = 2000


class IngestError(RuntimeError):
    pass


def next_run_id(year: int, runs_dir: Path = RUNS) -> str:
    top = 0
    for p in runs_dir.glob(f"sb-run-{year}-*.md") if runs_dir.exists() else []:
        m = RUN_ID.match(p.stem)
        if m:
            top = max(top, int(m.group(2)))
    return f"sb-run-{year}-{top + 1:04d}"


def _f(v: Any) -> float | None:
    return F._num(v) if not isinstance(v, bool) else None


def read_scores(obj: Any) -> dict[str, Any]:
    """점수 JSON 에서 아는 열쇠만 꺼낸다. 없는 것은 None."""
    if not isinstance(obj, dict):
        raise IngestError("점수 파일이 JSON 객체가 아니다")
    pl = obj.get("plddt")
    if not (isinstance(pl, list) and pl and all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in pl)):
        pl = None
    pae = None
    if isinstance(obj.get("pae"), list) or isinstance(obj.get("predicted_aligned_error"), list):
        pae, _ = F.parse_pae(obj)
    settings = obj.get("settings") if isinstance(obj.get("settings"), dict) else {}
    return {"plddt": [float(v) for v in pl] if pl else None, "pae": pae, "ptm": _f(obj.get("ptm")), "iptm": _f(obj.get("iptm")),
            "ranking_score": _f(obj.get("ranking_score")), "fraction_disordered": _f(obj.get("fraction_disordered")),
            "has_clash": obj.get("has_clash") if isinstance(obj.get("has_clash"), bool) else None,
            "settings": {str(k): v for k, v in sorted(settings.items()) if isinstance(v, (str, int, float, bool))}}


def low_segments(pl: list[float], cut: float = 50.0, min_len: int = 5) -> list[tuple[int, int]]:
    """pLDDT 가 cut 이하로 min_len 잔기 넘게 이어지는 구간(1부터 센 번호)."""
    out, i, n = [], 0, len(pl)
    while i < n:
        if pl[i] <= cut:
            j = i
            while j < n and pl[j] <= cut:
                j += 1
            if j - i >= min_len:
                out.append((i + 1, j))
            i = j
        else:
            i += 1
    return out


def _fmt(v: Any, nd: int = 2) -> str:
    return "기록 없음" if v is None else (f"{v:.{nd}f}" if isinstance(v, float) else str(v))


def _yaml(v: Any) -> str:
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return repr(v)
    return json.dumps(str(v), ensure_ascii=False)


def build(*, run_id: str, tool: str, target: str, structure_name: str, structure_text: str, scores: dict[str, Any] | None,
          scores_name: str = "", pae_obj: Any = None, pae_name: str = "", target_key: str = "", notebook: str = "",
          date: str, note: str = "", chain: str | None = None) -> tuple[dict[str, Any], str]:
    """→ (캐시 JSON, 카드 글). 파일을 쓰지 않는 순수 함수."""
    if tool not in TOOLS:
        raise IngestError(f"tool 「{tool}」 — {' | '.join(TOOLS)}")
    if not RUN_ID.match(run_id):
        raise IngestError(f"id 「{run_id}」 — sb-run-YYYY-NNNN")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
        raise IngestError("date 는 YYYY-MM-DD")
    target = " ".join(str(target).split())
    if not target:
        raise IngestError("target(무엇을 예측했는가)이 비었다")
    try:
        tr = F.parse_structure(structure_text, structure_name, chain)
    except F.FetchError as e:
        raise IngestError(f"구조 파일: {e}") from e
    n = len(tr["seq"])
    if n > MAX_SEQ:
        raise IngestError(f"잔기 {n}개 — 사슬 하나에 {MAX_SEQ} 까지만 들인다")
    sc = read_scores(scores) if scores is not None else read_scores({})

    plddt, pl_src = None, ""
    if tool not in NO_PLDDT:
        if sc["plddt"] and len(sc["plddt"]) == n:
            plddt, pl_src = sc["plddt"], "점수 파일의 plddt"
        elif all(v is not None and 0 <= v <= 100 for v in tr["b"]):
            plddt, pl_src = [float(v) for v in tr["b"]], "구조 파일의 B-factor 칸(Cα)"
    pae, pae_src = None, ""
    if pae_obj is not None:
        pae, _ = F.parse_pae(pae_obj)
        pae_src = pae_name or "PAE 파일"
    elif sc["pae"] is not None:
        pae, pae_src = sc["pae"], "점수 파일의 pae"
    if pae is not None and len(pae) != n:
        # 사슬이 여럿인 복합체의 PAE(전체 토큰)는 사슬 하나의 자취와 크기가 다르다 — 잘라 맞추지 않는다
        pae_src = f"크기가 달라 싣지 않음(PAE {len(pae)} · 사슬 {n})"
        pae = None

    sha = hashlib.sha256(structure_text.encode("utf-8")).hexdigest()[:16]
    asset_name = f"run-{run_id}.json"
    bundle = F.make_bundle(f"run-{run_id}", tr, plddt=plddt, pae=pae, extra={
        "run": run_id, "target": target_key or None, "uniprot": None, "pdbId": None, "source": "run", "tool": tool, "version": None,
        "fetchedAt": date, "label": target, "chain": tr["chain"], "res": tr["nums"], "ptm": sc["ptm"], "iptm": sc["iptm"], "structureSha": sha})
    bundle["sites"] = []
    size = len(F.dump(bundle).encode("utf-8"))
    if size > F.MAX_BYTES:
        raise IngestError(f"캐시가 {size} 바이트 — 목표 {F.MAX_BYTES} 를 넘는다(잔기 {n})")

    mean = bundle["meanPlddt"]
    frac = bundle.get("plddtFrac")
    pg = bundle["paeGrid"]
    ssn = {k: tr["ss"].count(k) for k in "HEC"}
    low = low_segments(plddt) if plddt else []
    inputs = [structure_name] + ([scores_name] if scores_name else []) + ([pae_name] if pae_name else [])
    fm = [
        ("id", run_id), ("type", "structbio"), ("kind", "run"), ("topic", "Structural Biology"), ("subtopic", f"{target} — {TOOL_NAME[tool]}"),
        ("tool", tool), ("target", target), ("target_key", target_key or None), ("seq_len", n), ("mean_plddt", mean), ("ptm", sc["ptm"]),
        ("iptm", sc["iptm"]), ("notebook", notebook or None), ("struct_asset", f"docs/assets/structbio/{asset_name}"), ("structure_sha", sha),
        ("status", "logged"), ("date", date), ("updated", date), ("confidence", "medium"),
        ("source", "ingest_structbio_run.py — " + " · ".join(inputs)),
    ]
    L = ["---"] + [f"{k}: {_yaml(v)}" for k, v in fm] + ["tags: [structbio, run, " + tool + "]", "---", ""]
    L += ["## 실행 설정", "",
          f"- 도구: {TOOL_NAME[tool]}",
          f"- 대상: {target}" + (f" (표적 등록부 `{target_key}`)" if target_key else ""),
          f"- 사슬 {tr['chain'] or '—'} · 잔기 {n}개 · 번호 {tr['nums'][0]}–{tr['nums'][-1]}",
          f"- 들인 파일: {' · '.join('`' + x + '`' for x in inputs)}",
          f"- 노트북: {('`' + notebook + '`') if notebook else '기록 없음'}"]
    L += [f"- 설정 `{k}`: {v}" for k, v in sc["settings"].items()]
    if note:
        L.append(f"- 메모: {' '.join(note.split())}")
    L += ["", "서열:", "", "```", tr["seq"], "```", "", "## 실측 지표", "",
          "아래 숫자는 들인 파일에서 스크립트가 셈했다. 손으로 고치지 않는다(`export_structbio_web.py --check` 가 캐시와 대조한다).", "",
          "| 지표 | 값 | 어디서 |", "| --- | --- | --- |",
          f"| 평균 pLDDT | {_fmt(mean)} | {pl_src or ('이 도구의 구조 파일에는 pLDDT 가 없다' if tool in NO_PLDDT else '기록 없음')} |"]
    if frac:
        L.append(f"| pLDDT 구간 | >90 {frac['vh']:.1%} · 70–90 {frac['h']:.1%} · 50–70 {frac['l']:.1%} · ≤50 {frac['vl']:.1%} | 잔기 비율 |")
    L += [f"| pTM | {_fmt(sc['ptm'])} | 점수 파일 |", f"| ipTM | {_fmt(sc['iptm'])} | 점수 파일(복합체일 때만 있다) |"]
    if sc["ranking_score"] is not None:
        L.append(f"| ranking_score | {_fmt(sc['ranking_score'])} | 점수 파일 |")
    if sc["fraction_disordered"] is not None:
        L.append(f"| fraction_disordered | {_fmt(sc['fraction_disordered'])} | 점수 파일 |")
    if sc["has_clash"] is not None:
        L.append(f"| has_clash | {'true' if sc['has_clash'] else 'false'} | 점수 파일 |")
    L.append(f"| PAE | {'평균 ' + _fmt(pg['mean']) + ' Å · 최대 ' + _fmt(pg['max']) + ' Å' if pg else '기록 없음'} | {pae_src or '기록 없음'} |")
    L += ["", "## 구조 관찰", "",
          "스크립트가 좌표에서 센 것만 적는다. 해석은 아래 스레드에서 한다.", "",
          f"- 2차 구조({'파일의 기록' if tr['ssSource'] == 'file' else 'Cα 거리로 어림'}): 나선 {ssn['H']} · 가닥 {ssn['E']} · 그 밖 {ssn['C']} 잔기"]
    if plddt:
        L.append("- pLDDT ≤ 50 이 5 잔기 넘게 이어지는 구간: " + (", ".join(f"{a}–{b}" for a, b in low) if low else "없음"))
    L += ["", "## 스레드", "",
          "<!-- `### 나 · YYYY-MM-DD` 로 내 해석 · 물음을 쓰고, 앱의 「Claude에게 구조 해석 질문 복사」로 보낸다. Claude 차례는 `### Claude · YYYY-MM-DD`. -->", ""]
    return bundle, "\n".join(L)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--tool", required=True, choices=TOOLS)
    ap.add_argument("--target", required=True, help="무엇을 예측했는가(사람이 읽는 이름)")
    ap.add_argument("--structure", required=True, help=".pdb | .cif")
    ap.add_argument("--scores", help="점수 JSON")
    ap.add_argument("--pae", help="PAE JSON(점수 파일에 pae 가 없을 때)")
    ap.add_argument("--chain")
    ap.add_argument("--target-key", default="", help="표적 등록부의 key(있으면)")
    ap.add_argument("--notebook", default="")
    ap.add_argument("--note", default="")
    ap.add_argument("--date", help="YYYY-MM-DD (기본: 오늘)")
    ap.add_argument("--id", help="sb-run-YYYY-NNNN (기본: 다음 빈 번호)")
    ap.add_argument("--runs-dir", default=str(RUNS))
    ap.add_argument("--assets-dir", default=str(ASSETS))
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    date = a.date or dt.date.today().isoformat()
    runs, assets = Path(a.runs_dir), Path(a.assets_dir)
    try:
        sp = Path(a.structure)
        scores = json.loads(Path(a.scores).read_text(encoding="utf-8")) if a.scores else None
        pae = json.loads(Path(a.pae).read_text(encoding="utf-8")) if a.pae else None
        run_id = a.id or next_run_id(int(date[:4]), runs)
        if (runs / f"{run_id}.md").exists() and not a.dry_run:
            raise IngestError(f"{run_id}.md 가 이미 있다 — 스레드가 지워지지 않게 덮어쓰지 않는다(다른 --id 를 준다)")
        bundle, card = build(run_id=run_id, tool=a.tool, target=a.target, structure_name=sp.name, structure_text=sp.read_text(encoding="utf-8"),
                             scores=scores, scores_name=Path(a.scores).name if a.scores else "", pae_obj=pae, pae_name=Path(a.pae).name if a.pae else "",
                             target_key=a.target_key, notebook=a.notebook, date=date, note=a.note, chain=a.chain)
    except (OSError, ValueError, IngestError, F.FetchError) as e:
        print(f"들이지 못했다: {e}", file=sys.stderr)
        return 1
    if a.dry_run:
        print(card)
        return 0
    runs.mkdir(parents=True, exist_ok=True)
    assets.mkdir(parents=True, exist_ok=True)
    (assets / f"run-{run_id}.json").write_text(F.dump(bundle), encoding="utf-8", newline="\n")
    (runs / f"{run_id}.md").write_text(card, encoding="utf-8", newline="\n")
    print(f"들임: {run_id} — 잔기 {bundle['n']} · 평균 pLDDT {_fmt(bundle['meanPlddt'])} · pTM {_fmt(bundle['ptm'])}")
    print(f"  content/structbio/runs/{run_id}.md · docs/assets/structbio/run-{run_id}.json")
    print("  다음: python pipelines/export_structbio_web.py --check && python pipelines/publish.py -m \"구조생물학 실행 로그: " + run_id + "\"")
    return 0


if __name__ == "__main__":
    sys.exit(main())
