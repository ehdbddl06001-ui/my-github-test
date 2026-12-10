#!/usr/bin/env python3
"""export_research_web.py — 「도전! 논문 준비」(content/ailab/paper-prep/*.md) 를 웹 번들로 내보낸다.

본과 3학년 동안 접근 가능한 공개 데이터셋 · 유전체학 열린 문제를 바탕으로
4개 연구 트랙(1 Main + 3 Sub)과 나 ↔ Claude 왕복 연구 대화 스레드를 구조화해 내보낸다.

산출물: window.MEDKOS_RESEARCH (docs/research.js)
  { generated, stages, stageOrder[], repoLabels, tracks[] }
사용: python pipelines/export_research_web.py [--check]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

from frontmatter import load
from datasets import DATASETS

ROOT = Path(__file__).resolve().parent.parent
PREP_DIR = ROOT / "content" / "ailab" / "paper-prep"
GEN_DIR = ROOT / "content" / "genomics"
OUT = ROOT / "docs" / "research.js"

STAGE_ORDER = ("idea", "literature", "protocol", "experiment", "writing", "submitted")
STAGE_LABELS = {
    "idea": "가설 탐색",
    "literature": "문헌 정리",
    "protocol": "프로토콜 설계",
    "experiment": "실험 · 분석",
    "writing": "초고 작성",
    "submitted": "투고 · 수정",
}
REPO_LABELS = {
    "ecg-lab": "ehdbddl06001-ui/ecg-lab (실험 코드 분리)",
    "medkos": "MedKOS (유전체학 · 학습 통합)",
    "separate": "별도 실험 저장소 권장 (MedKOS엔 로드맵만)",
}
REQ_SECTIONS = [
    "한 줄 가설",
    "6단계 마일스톤",
    "이번 주 15분 미션",
    "확정된 결정",
    "아직 고민 중인 쟁점",
    "연구 대화 스레드",
    "연결된 자료",
]
SPEAKERS = ("Claude", "나")
TURN_RE = re.compile(r"^### +(\S+) +· +(\d{4}-\d{2}-\d{2})\s*$")
TAG_BULLET_RE = re.compile(r"^\*\*\[([^\]]+)\]\*\*\s*(.+)$")
BOLD_KV_RE = re.compile(r"^\*\*([^*]+)\*\*\s*[:—-]\s*(.+)$")
DATASET_MAP = {d["key"]: d for d in DATASETS}


def _genomics_ids() -> set[str]:
    ids: set[str] = set()
    if GEN_DIR.exists():
        for p in GEN_DIR.rglob("*.md"):
            d = load(p)
            if d.id:
                ids.add(d.id)
    return ids


def split_sections(body: str) -> tuple[list[str], dict[str, str]]:
    """본문의 `## 제목` 순서를 보존해 가른다(코드 펜스 안 `## ` 제외)."""
    order: list[str] = []
    out: dict[str, str] = {}
    name: str | None = None
    buf: list[str] = []
    fence = False
    clean_body = re.sub(r"<!--.*?-->", "", body, flags=re.DOTALL)
    for line in clean_body.splitlines():
        if line.strip().startswith("```"):
            fence = not fence
        if line.startswith("## ") and not fence:
            if name is not None:
                out[name] = "\n".join(buf).strip()
            name = line[3:].strip()
            order.append(name)
            buf = []
        elif name is not None:
            buf.append(line)
    if name is not None:
        out[name] = "\n".join(buf).strip()
    return order, out


def parse_bullets(text: str) -> list[str]:
    """들여쓴 이어지는 줄을 포함한 `- ` / `* ` 불릿 목록을 뽑는다."""
    items: list[str] = []
    cur: list[str] | None = None
    for line in text.splitlines():
        m = re.match(r"^\s*[-*]\s+(.*)$", line)
        if m:
            if cur is not None:
                items.append(" ".join(cur).strip())
            cur = [m.group(1).strip()]
        elif cur is not None and re.match(r"^\s{2,}\S", line):
            cur.append(line.strip())
        elif not line.strip():
            continue
        else:
            if cur is not None:
                items.append(" ".join(cur).strip())
                cur = None
    if cur is not None:
        items.append(" ".join(cur).strip())
    return [x for x in items if x]


def parse_milestones(text: str) -> tuple[list[dict], list[str]]:
    errs: list[str] = []
    phases: list[dict] = []
    chunks = re.split(r"(?m)^### +", text)[1:]
    if len(chunks) != 6:
        errs.append(f"6단계 마일스톤은 ### 소절이 정확히 6개여야 합니다 (현재 {len(chunks)}개)")
        return phases, errs
    for idx, raw in enumerate(chunks, start=1):
        title_line, _, body = raw.partition("\n")
        title = title_line.strip()
        items = parse_bullets(body)
        if not title.startswith(f"{idx}."):
            errs.append(f"마일스톤 {idx}단계 머리말이 '{idx}.' 로 시작하지 않습니다: {title}")
        if not items:
            errs.append(f"마일스톤 '{title}' 에 - 항목이 비어 있습니다")
        phases.append({"step": idx, "title": title, "items": items})
    return phases, errs


def parse_missions(text: str) -> tuple[list[dict], list[str]]:
    errs: list[str] = []
    out: list[dict] = []
    bullets = parse_bullets(text)
    if len(bullets) < 2:
        errs.append("이번 주 15분 미션은 2개 이상이어야 합니다")
    for raw in bullets:
        m = TAG_BULLET_RE.match(raw)
        if m:
            out.append({"tag": m.group(1).strip(), "text": m.group(2).strip()})
        else:
            out.append({"tag": "미션", "text": raw})
    return out, errs


def parse_kv_bullets(text: str) -> list[dict]:
    out: list[dict] = []
    for raw in parse_bullets(text):
        m = BOLD_KV_RE.match(raw)
        if m:
            out.append({"title": m.group(1).strip(), "body": m.group(2).strip()})
        else:
            out.append({"title": "", "body": raw})
    return out


def parse_thread(text: str) -> tuple[list[dict], list[str]]:
    turns: list[dict] = []
    errs: list[str] = []
    cur: dict | None = None
    for line in text.splitlines():
        m = TURN_RE.match(line)
        if m:
            cur = {"who": m.group(1), "date": m.group(2), "md": []}
            turns.append(cur)
            if cur["who"] not in SPEAKERS:
                errs.append(f"연구 대화 스레드 화자 오류 '{cur['who']}' — Claude 또는 나")
        elif line.startswith("### "):
            errs.append(f"연구 대화 스레드 머리말 형식 오류: {line[:40]} (### Claude · YYYY-MM-DD)")
        elif cur is not None:
            cur["md"].append(line)
        elif line.strip():
            errs.append("연구 대화 스레드가 차례 머리말(### Claude · 날짜) 없이 시작합니다")
    for t in turns:
        t["md"] = "\n".join(t["md"]).strip()
        if not t["md"]:
            errs.append(f"{t['who']} · {t['date']} 차례 본문이 비어 있습니다")
    if not any(t["who"] == "Claude" and "?" in t["md"] for t in turns):
        errs.append("연구 대화 스레드에 '?' 로 끝나는 Claude 차례 질문이 최소 1개 필요합니다")
    return turns, errs


def build() -> tuple[dict, list[str]]:
    errs: list[str] = []
    tracks: list[dict] = []
    gen_ids = _genomics_ids()
    seen_tracks: set[int] = set()

    paths = sorted(PREP_DIR.glob("*.md")) if PREP_DIR.exists() else []
    if not paths:
        errs.append("content/ailab/paper-prep/*.md 파일이 없습니다")

    for p in paths:
        d = load(p)
        if d.errors:
            errs.extend(f"{p.name}: {e}" for e in d.errors)
            continue
        m = d.meta
        if d.type != "ailab" or m.get("kind") != "paper-prep":
            errs.append(f"{p.name}: type=ailab 및 kind=paper-prep 필요")
            continue
        if m.get("confidence") == "high":
            errs.append(f"{p.name}: confidence=high 금지 (medium 권장)")

        tr_no = m.get("track")
        if not isinstance(tr_no, int) or tr_no < 1:
            errs.append(f"{p.name}: track 번호는 양의 정수여야 합니다")
            continue
        if tr_no in seen_tracks:
            errs.append(f"{p.name}: track {tr_no} 중복")
        seen_tracks.add(tr_no)

        prio = str(m.get("priority", "") or "")
        if prio not in ("main", "sub"):
            errs.append(f"{p.name}: priority 는 main 또는 sub 여야 합니다 ({prio})")
        stage = str(m.get("stage", "") or "")
        if stage not in STAGE_LABELS:
            errs.append(f"{p.name}: 허용되지 않는 stage '{stage}'")
        repo_target = str(m.get("repo_target", "") or "")
        if repo_target not in REPO_LABELS:
            errs.append(f"{p.name}: 허용되지 않는 repo_target '{repo_target}'")
        if repo_target == "ecg-lab" and not str(m.get("external_repo_url", "") or "").startswith("https://"):
            errs.append(f"{p.name}: repo_target=ecg-lab 는 external_repo_url(https://...)이 필요합니다")

        ds_keys = [str(k) for k in (m.get("datasets") or [])]
        ds_meta = []
        for k in ds_keys:
            if k not in DATASET_MAP:
                errs.append(f"{p.name}: datasets.py 에 없는 데이터셋 키 '{k}'")
            else:
                dm = DATASET_MAP[k]
                ds_meta.append({
                    "key": dm["key"],
                    "name": dm["name"],
                    "modality": dm["modality"],
                    "task": dm["task"],
                    "records": dm.get("records", ""),
                    "access": dm["access"],
                    "colabReady": bool(dm.get("colab_ready", False)),
                    "url": dm["url"],
                })

        gx_links = [str(x) for x in (m.get("genomics_links") or [])]
        for gid in gx_links:
            if gid not in gen_ids:
                errs.append(f"{p.name}: content/genomics 에 없는 id '{gid}'")

        order, secs = split_sections(d.body)
        if order != REQ_SECTIONS:
            errs.append(f"{p.name}: ## 절 구성/순서 불일치 ({order} != {REQ_SECTIONS})")
            continue

        milestones, m_errs = parse_milestones(secs["6단계 마일스톤"])
        missions, mi_errs = parse_missions(secs["이번 주 15분 미션"])
        decisions = parse_kv_bullets(secs["확정된 결정"])
        issues = parse_kv_bullets(secs["아직 고민 중인 쟁점"])
        thread, th_errs = parse_thread(secs["연구 대화 스레드"])
        errs.extend(f"{p.name}: {e}" for e in (m_errs + mi_errs + th_errs))

        tracks.append({
            "id": d.id,
            "path": d.path.relative_to(ROOT).as_posix(),
            "track": tr_no,
            "topic": str(m.get("topic", "") or ""),
            "subtopic": str(m.get("subtopic", "") or ""),
            "priority": prio,
            "stage": stage,
            "stageLabel": STAGE_LABELS.get(stage, stage),
            "pkRotation": str(m.get("pk_rotation", "") or ""),
            "repoTarget": repo_target,
            "repoLabel": REPO_LABELS.get(repo_target, repo_target),
            "externalRepoUrl": str(m.get("external_repo_url", "") or ""),
            "datasets": ds_keys,
            "datasetMeta": ds_meta,
            "genomicsLinks": gx_links,
            "targetJournals": [str(j) for j in (m.get("target_journals") or [])],
            "date": str(m.get("date", "") or ""),
            "updated": str(m.get("updated") or m.get("date") or ""),
            "tags": [str(t) for t in (m.get("tags") or [])],
            "related": [str(r) for r in (m.get("related") or [])],
            "hypothesis": secs["한 줄 가설"],
            "milestones": milestones,
            "missions": missions,
            "decisions": decisions,
            "issues": issues,
            "thread": thread,
            "resources": secs["연결된 자료"],
        })

    if tracks and sum(1 for t in tracks if t["priority"] == "main") != 1:
        errs.append("Main(투고 1순위) 트랙은 정확히 1개여야 합니다")

    tracks.sort(key=lambda t: t["track"])
    payload = {
        "generated": date.today().isoformat(),
        "stageOrder": list(STAGE_ORDER),
        "stages": STAGE_LABELS,
        "repoLabels": REPO_LABELS,
        "tracks": tracks,
    }
    return payload, errs


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="검증만 하고 파일을 쓰지 않는다")
    args = ap.parse_args()

    payload, errs = build()
    if errs:
        for e in errs:
            print(f"[ERR] {e}", file=sys.stderr)
        return 1
    if args.check:
        print(f"[OK] paper-prep 트랙 {len(payload['tracks'])}개 계약 검증 통과")
        return 0

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        "// 자동 생성 파일 — 수정하지 마세요.\n"
        "// 원본: content/ailab/paper-prep/*.md\n"
        "//   → `python pipelines/export_research_web.py`로 재생성\n"
        "window.MEDKOS_RESEARCH = " + json.dumps(payload, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    print(f"생성: {OUT.relative_to(ROOT)}  트랙 {len(payload['tracks'])}개")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
