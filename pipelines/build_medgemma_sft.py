"""build_medgemma_sft.py — MedKOS 자료(영상 문항·글 문항·개념 정리본·선택적 비공개 해리슨 22판)를
MedGemma 2 E4B(google/medgemma-2-E4B-it) LoRA 파인튜닝용 JSONL 데이터셋으로 변환한다.

원칙:
- 결정론적 변환: frontmatter 파싱·HTML 정제·라이선스 필터링·그룹 단위 분할(누수 방지)을 코드가 수행한다.
- 라이선스 안전장치: AI 학습이 가능한 오픈 라이선스 영상(CC0, CC BY 3.0/4.0, ODC-By,
  NIH CC unrestricted, NLM commercial+non-commercial)만 허용하고 SCIN/NC/ND/미상 라이선스는 기본 제외한다.
- 누수 방지: 같은 (topic, authoring_key/subtopic/condition) 그룹은 반드시 train 또는 val 한쪽에만 들어간다.
  또한 프로그래밍 합성 심전도 메타(figure.rhythm 등)는 정답 누설이므로 절대 프롬프트에 넣지 않으며
  실제 래스터 이미지가 없는 문항은 기본 제외한다(--skip-synthetic-figures).
- 저작권 경계: --harrison-dir 를 쓸 때 --out-dir 이 content/ 또는 docs/ 안쪽이면 실행을 거부한다.
  해리슨 원문은 저장소에 절대 쓰지 않고 로컬 build/ 또는 Google Drive 작업 폴더에만 쓴다.

출력(--out-dir):
- train.jsonl              (Unsloth FastVisionModel / Gemma 4 messages 포맷)
- val.jsonl
- eval_benchmark.jsonl     (base vs fine-tuned A/B 평가용 val 부분집합)
- license_audit.json       (관측된 모든 이미지 라이선스 허용/제외 내역)
- build_report.json        (태스크·소스·분할 통계)
- (해리슨 입력 시) harrison_cpt.jsonl, harrison_cpt_with_replay.jsonl, harrison_rag_sft.jsonl
"""
from __future__ import annotations

import argparse
import html
import json
import random
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "pipelines"))
import frontmatter as fm  # noqa: E402

SYSTEM_MEDICAL_QA = (
    "당신은 의학 학습을 돕는 정확한 임상 AI 튜터입니다. "
    "제시된 증례·검사소견·영상을 근거로 가장 적절한 답을 고르고, "
    "핵심 근거와 오답 감별 및 예외 사항을 한국어로 명확히 설명하세요."
)

SYSTEM_IMAGE_FINDING = (
    "당신은 의학 영상 판독을 돕는 임상 AI 튜터입니다. "
    "영상에서 관찰되는 핵심 소견과 감별 단서를 과장 없이 간결한 한국어로 기술하고, "
    "제시된 근거가 있으면 문서 ID를 인용하세요."
)

SYSTEM_RAG_GROUNDED = (
    "당신은 근거 문서 기반 의학 학습 도우미입니다. "
    "반드시 제공된 근거 문서에 적힌 내용만 사용해 한국어로 답하고, 문서 ID([문서ID])를 인용하세요. "
    "근거 문서의 방향·예외·금기를 뒤집지 마세요. "
    "제공된 문서에 질문의 답이 없으면 추측하지 말고 '근거 없음'이라고 답하세요."
)

SYSTEM_HARRISON_READER = (
    "당신은 의학 교과서 발췌문을 정확히 읽고 요약·정리하는 임상 학습 도우미입니다. "
    "제공된 발췌문에 없는 사실을 지어내지 말고, 출처 표기([harrison-22: ...])를 유지하세요."
)

_HARRISON_PAGE_RE = re.compile(r"={3,}\s*\[H(21|22)\s+p\.(\d+)\]\s*={3,}")
_HTML_BR_RE = re.compile(r"<\s*br\s*/?\s*>", re.IGNORECASE)
_HTML_TR_END_RE = re.compile(r"<\s*/\s*tr\s*>", re.IGNORECASE)
_HTML_CELL_END_RE = re.compile(r"<\s*/\s*(td|th)\s*>", re.IGNORECASE)
_HTML_BLOCK_END_RE = re.compile(r"<\s*/\s*(p|div|li|ul|ol|table|thead|tbody)\s*>", re.IGNORECASE)
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_MULTI_NL_RE = re.compile(r"\n{3,}")
_MULTI_SPACE_RE = re.compile(r"[ \t]{2,}")
_ANSWER_LETTER_RE = re.compile(r"^\s*([A-E①②③④⑤])\s*[\.\):]?\s*")
_CIRCLED_TO_LETTER = {"①": "A", "②": "B", "③": "C", "④": "D", "⑤": "E"}


# ---------------------------------------------------------------------------
# 1. License gate
# ---------------------------------------------------------------------------

def classify_image_license(license_str: str | None, allow_scin: bool = False) -> tuple[bool, str]:
    """이미지 라이선스 문자열이 AI 학습에 허용되는 오픈 라이선스인지 판정한다."""
    raw = (license_str or "").strip()
    if not raw:
        return False, "missing_license"

    low = re.sub(r"\s+", " ", raw.lower())

    # 1) SCIN 전용 정책은 기본 제외 (사용자가 약관 확인 후 --allow-scin 시에만 허용)
    if "scin" in low:
        if allow_scin:
            return True, "scin_explicitly_allowed"
        return False, "scin_restricted"

    # 2) 금지 토큰 우선 검사 (단, "commercial and non-commercial use"는 허용 문구)
    sanitized_for_nc = low.replace("commercial and non-commercial", "all_uses")
    sanitized_for_nc = sanitized_for_nc.replace("commercial and noncommercial", "all_uses")

    if re.search(r"(?<![a-z])nc(?![a-z])", sanitized_for_nc) or "non-commercial" in sanitized_for_nc or "noncommercial" in sanitized_for_nc:
        return False, "non_commercial_restricted"
    if re.search(r"(?<![a-z])nd(?![a-z])", low) or "noderiv" in low or "no derivatives" in low or "no-derivatives" in low:
        return False, "no_derivatives_restricted"
    if "all rights reserved" in low:
        return False, "all_rights_reserved"

    # 3) 명시적 허용 화이트리스트
    if any(tok in low for tok in ("cc0 1.0", "cc0", "public domain", "public-domain")):
        return True, "allow_cc0_or_pd"
    if (
        re.fullmatch(r"cc[\s\-]by(?:\s+[1-4]\.0)?(?:\s+(?:international|unported|deed))?", low)
        or "creative commons attribution 4.0" in low
        or "creative commons attribution 3.0" in low
        or "creative commons attribution 2.0" in low
        or "cc by 4.0" in low
        or "cc by 3.0" in low
        or "cc-by-4.0" in low
        or "cc-by-3.0" in low
        or re.search(r"\bcc[\s\-]by\b", low)
    ):
        return True, "allow_cc_by"
    if "open data commons attribution" in low or "odc-by" in low or "odc by" in low:
        return True, "allow_odc_by"
    if "nih clinical center" in low and "unrestricted use with attribution" in low:
        return True, "allow_nih_clinical_center"
    if "nlm data license agreement" in low and ("commercial and non-commercial use" in low or "commercial and noncommercial use" in low):
        return True, "allow_nlm_all_use"

    return False, "unknown_or_unverified_license"


# ---------------------------------------------------------------------------
# 2. Text / HTML cleaning & section parsing
# ---------------------------------------------------------------------------

def clean_html_to_text(text: str | None) -> str:
    """해설 안의 HTML(<b>, <br>, <table> 등)을 수치·단위 손실 없이 읽기 좋은 텍스트로 정제한다."""
    if not text:
        return ""
    s = str(text).replace("\r\n", "\n").replace("\r", "\n")
    s = _HTML_BR_RE.sub("\n", s)
    s = _HTML_CELL_END_RE.sub(" | ", s)
    s = _HTML_TR_END_RE.sub("\n", s)
    s = _HTML_BLOCK_END_RE.sub("\n", s)
    s = _HTML_TAG_RE.sub("", s)
    s = html.unescape(s)
    lines = []
    for ln in s.splitlines():
        ln = _MULTI_SPACE_RE.sub(" ", ln).strip()
        # 표 끝의 불필요한 구분자 정리
        ln = re.sub(r"\s*\|\s*$", "", ln)
        ln = re.sub(r"^\|\s*", "", ln)
        lines.append(ln)
    out = "\n".join(lines)
    out = _MULTI_NL_RE.sub("\n\n", out)
    return out.strip()


def normalize_answer_letter(ans: Any) -> str:
    """정답 필드를 A~E 단일 문자로 정규화한다."""
    s = str(ans or "").strip()
    if not s:
        return ""
    if s in _CIRCLED_TO_LETTER:
        return _CIRCLED_TO_LETTER[s]
    m = _ANSWER_LETTER_RE.match(s)
    if m:
        tok = m.group(1)
        return _CIRCLED_TO_LETTER.get(tok, tok)
    return s


def normalize_group_token(val: Any) -> str:
    s = str(val or "").strip().lower()
    s = re.sub(r"\s+", " ", s)
    s = re.sub(r"[^\w가-힣\-\./ ]+", "", s)
    return s.strip()


def extract_explanation_section(body: str) -> str:
    """마크다운 본문에서 '## 정답 및 해설' 절을 추출해 HTML 을 정리한다."""
    m = re.search(r"^##\s*정답\s*및\s*해설\s*$([\s\S]*?)(?=^##\s+|\Z)", body, re.MULTILINE)
    if not m:
        return ""
    raw = m.group(1).strip()
    return clean_html_to_text(raw)


def format_clinical_context(meta: dict[str, Any]) -> str:
    """frontmatter 의 vitals/labs 구조화 데이터를 텍스트 블록으로 변환한다."""
    parts: list[str] = []

    def _fmt_items(label: str, items: Any) -> None:
        if not items:
            return
        lines: list[str] = []
        if isinstance(items, list):
            for it in items:
                if isinstance(it, dict):
                    name = str(it.get("name") or it.get("label") or "").strip()
                    val = str(it.get("value") or "").strip()
                    ref = str(it.get("ref") or it.get("unit") or "").strip()
                    if name and val:
                        suffix = f" ({ref})" if ref else ""
                        lines.append(f"- {name}: {val}{suffix}")
                    elif val:
                        lines.append(f"- {val}")
                elif isinstance(it, str) and it.strip():
                    lines.append(f"- {it.strip()}")
        elif isinstance(items, dict):
            for k, v in items.items():
                lines.append(f"- {k}: {v}")
        elif isinstance(items, str) and items.strip():
            lines.append(f"- {items.strip()}")
        if lines:
            parts.append(f"[{label}]\n" + "\n".join(lines))

    _fmt_items("활력징후", meta.get("vitals"))
    _fmt_items("검사소견", meta.get("labs"))
    if meta.get("clinical_data"):
        _fmt_items("임상자료", meta.get("clinical_data"))
    if meta.get("data_box"):
        _fmt_items("자료", meta.get("data_box"))
    return "\n\n".join(parts)


def format_choices(choices: list[Any]) -> str:
    return "\n".join(str(c).strip() for c in choices if str(c).strip())


def format_image_path(path: Path, repo_root: Path, mode: str) -> str:
    if mode == "absolute":
        return str(path.resolve())
    try:
        return path.resolve().relative_to(repo_root.resolve()).as_posix()
    except ValueError:
        return str(path.resolve())


def make_messages(
    system_text: str,
    user_text: str,
    assistant_text: str,
    image_path: str | None = None,
) -> list[dict[str, Any]]:
    user_content: list[dict[str, Any]] = []
    if image_path:
        user_content.append({"type": "image", "image": image_path})
    user_content.append({"type": "text", "text": user_text})
    return [
        {"role": "system", "content": [{"type": "text", "text": system_text}]},
        {"role": "user", "content": user_content},
        {"role": "assistant", "content": [{"type": "text", "text": assistant_text}]},
    ]


def build_mcq_assistant_text(meta: dict[str, Any], body: str) -> str:
    ans = normalize_answer_letter(meta.get("answer"))
    expl = extract_explanation_section(body)
    if expl:
        # 맨 위 "> 정답: X" 줄과 중복되지 않게 정리
        expl_lines = [ln for ln in expl.splitlines() if not re.match(r"^\s*>?\s*정답\s*:\s*[A-E①②③④⑤]\s*$", ln)]
        expl_body = "\n".join(expl_lines).strip()
        if expl_body:
            return f"정답: {ans}\n\n{expl_body}"
    fallback = clean_html_to_text(str(meta.get("explanation") or ""))
    if fallback:
        return f"정답: {ans}\n\n- **정답 근거**: {fallback}"
    return f"정답: {ans}"


# ---------------------------------------------------------------------------
# 3. Task builders
# ---------------------------------------------------------------------------

def build_imaging_and_text_mcq(
    repo_root: Path,
    image_path_mode: str,
    allow_scin: bool,
    skip_synthetic_figures: bool,
    license_audit: dict[str, Any],
    stats: Counter,
) -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []

    # 3a. content/imaging/**/*.md (이미지 문항 + 텍스트 전용 문항)
    imaging_dir = repo_root / "content" / "imaging"
    if imaging_dir.exists():
        for md_path in sorted(imaging_dir.rglob("*.md")):
            text = md_path.read_text(encoding="utf-8", errors="ignore")
            meta, body = fm.split_frontmatter(text)
            if not meta.get("stem") or not meta.get("choices") or not meta.get("answer"):
                stats["skipped_incomplete_imaging"] += 1
                continue

            doc_id = str(meta.get("id") or md_path.stem)
            topic = normalize_group_token(meta.get("topic") or "general")
            sub = normalize_group_token(meta.get("authoring_key") or meta.get("subtopic") or doc_id)
            group_key = f"{topic}::{sub}"
            ans = normalize_answer_letter(meta.get("answer"))
            assistant_text = build_mcq_assistant_text(meta, body)

            fig = meta.get("figure")
            if isinstance(fig, dict) and fig.get("src"):
                src_rel = str(fig["src"]).lstrip("/\\")
                img_file = repo_root / "docs" / src_rel
                if not img_file.exists():
                    stats["missing_imaging_file"] += 1
                    license_audit["missing_files"].append({"id": doc_id, "src": src_rel})
                    continue

                att = meta.get("attribution") if isinstance(meta.get("attribution"), dict) else {}
                lic_str = str(att.get("license") or "").strip()
                allowed, reason = classify_image_license(lic_str, allow_scin=allow_scin)
                license_audit["by_license"][lic_str or "<empty>"] += 1
                if not allowed:
                    stats["excluded_imaging_license"] += 1
                    license_audit["excluded"].append({
                        "id": doc_id,
                        "source": "imaging",
                        "license": lic_str,
                        "reason": reason,
                        "dataset": str(att.get("dataset") or ""),
                    })
                    continue

                license_audit["allowed_count"] += 1
                user_parts = [clean_html_to_text(str(meta["stem"]))]
                clin = format_clinical_context(meta)
                if clin:
                    user_parts.append(clin)
                if fig.get("caption"):
                    user_parts.append(f"[영상 메타데이터] {clean_html_to_text(str(fig['caption']))}")
                user_parts.append(format_choices(meta["choices"]))
                user_parts.append("가장 적절한 답의 알파벳을 선택하고 근거와 오답 이유를 설명하세요.")

                records.append({
                    "id": doc_id,
                    "task": "imaging_vqa",
                    "source": "imaging",
                    "group_key": group_key,
                    "modality": str(meta.get("modality") or "UNKNOWN"),
                    "license": lic_str,
                    "gold_answer": ans,
                    "image_path": format_image_path(img_file, repo_root, image_path_mode),
                    "messages": make_messages(
                        SYSTEM_MEDICAL_QA,
                        "\n\n".join(user_parts),
                        assistant_text,
                        image_path=format_image_path(img_file, repo_root, image_path_mode),
                    ),
                })
                stats["task_imaging_vqa"] += 1
            else:
                # 이미지가 없는 imaging 카드(텍스트 문항)
                user_parts = [clean_html_to_text(str(meta["stem"]))]
                clin = format_clinical_context(meta)
                if clin:
                    user_parts.append(clin)
                user_parts.append(format_choices(meta["choices"]))
                user_parts.append("가장 적절한 답의 알파벳을 선택하고 근거와 오답 이유를 설명하세요.")

                records.append({
                    "id": doc_id,
                    "task": "text_mcq",
                    "source": "imaging_text",
                    "group_key": group_key,
                    "modality": "TEXT",
                    "license": "medkos_text",
                    "gold_answer": ans,
                    "image_path": None,
                    "messages": make_messages(
                        SYSTEM_MEDICAL_QA,
                        "\n\n".join(user_parts),
                        assistant_text,
                    ),
                })
                stats["task_text_mcq_imaging"] += 1

    # 3b. content/kmle/**/*.md & content/usmle/**/*.md
    for kind in ("kmle", "usmle"):
        qdir = repo_root / "content" / kind
        if not qdir.exists():
            continue
        for md_path in sorted(qdir.rglob("*.md")):
            text = md_path.read_text(encoding="utf-8", errors="ignore")
            meta, body = fm.split_frontmatter(text)
            if not meta.get("stem") or not meta.get("choices") or not meta.get("answer"):
                stats[f"skipped_incomplete_{kind}"] += 1
                continue

            doc_id = str(meta.get("id") or md_path.stem)
            fig = meta.get("figure")
            if fig:
                # 프로그래밍 생성 도식(예: {type: ecg, rhythm: vtach})은 실제 이미지 파일이 없으며
                # rhythm 필드는 정답 누설이므로 절대 프롬프트에 넣지 않고 기본 제외한다.
                has_raster = isinstance(fig, dict) and bool(fig.get("src")) and (repo_root / "docs" / str(fig.get("src"))).exists()
                if not has_raster and skip_synthetic_figures:
                    stats[f"skipped_synthetic_fig_{kind}"] += 1
                    continue

            topic = normalize_group_token(meta.get("topic") or "general")
            sub = normalize_group_token(meta.get("authoring_key") or meta.get("subtopic") or doc_id)
            group_key = f"{topic}::{sub}"
            ans = normalize_answer_letter(meta.get("answer"))

            user_parts = [clean_html_to_text(str(meta["stem"]))]
            clin = format_clinical_context(meta)
            if clin:
                user_parts.append(clin)
            user_parts.append(format_choices(meta["choices"]))
            if kind == "usmle":
                user_parts.append("Choose the best option (A-E) and explain the reasoning in Korean.")
            else:
                user_parts.append("가장 적절한 답의 알파벳을 선택하고 근거와 오답 이유를 설명하세요.")

            records.append({
                "id": doc_id,
                "task": "text_mcq",
                "source": kind,
                "group_key": group_key,
                "modality": "TEXT",
                "license": "medkos_text",
                "gold_answer": ans,
                "image_path": None,
                "messages": make_messages(
                    SYSTEM_MEDICAL_QA,
                    "\n\n".join(user_parts),
                    build_mcq_assistant_text(meta, body),
                ),
            })
            stats[f"task_text_mcq_{kind}"] += 1

    return records


def _resolve_concept_figure_path(repo_root: Path, raw_file: str) -> Path:
    p = Path(raw_file)
    if p.is_absolute():
        return p
    cand = repo_root / raw_file
    if cand.exists():
        return cand
    cand_docs = repo_root / "docs" / raw_file
    return cand_docs


def _format_concept_excerpt(meta: dict[str, Any]) -> str:
    doc_id = str(meta.get("id") or "")
    lines = [f"[문서 {doc_id}] {meta.get('title') or ''}"]
    if meta.get("condition"):
        lines.append(f"질환/대상: {meta['condition']}")
    summary = meta.get("summary") or []
    if isinstance(summary, list) and summary:
        lines.append("핵심 요약:")
        for s in summary:
            lines.append(f"- {clean_html_to_text(str(s))}")
    criteria = meta.get("criteria") or []
    if isinstance(criteria, list) and criteria:
        lines.append("판단·치료 기준:")
        for c in criteria:
            if not isinstance(c, dict):
                continue
            name = clean_html_to_text(str(c.get("name") or ""))
            stmt = clean_html_to_text(str(c.get("statement") or ""))
            exc = clean_html_to_text(str(c.get("exceptions") or ""))
            row = f"- {name}: {stmt}" if name else f"- {stmt}"
            if exc:
                row += f" (예외/주의: {exc})"
            lines.append(row)
    pitfalls = meta.get("pitfalls") or []
    if isinstance(pitfalls, list) and pitfalls:
        lines.append("혼동 비교·함정:")
        for pf in pitfalls:
            if not isinstance(pf, dict):
                continue
            contrast = clean_html_to_text(str(pf.get("contrast") or ""))
            point = clean_html_to_text(str(pf.get("point") or ""))
            exc = clean_html_to_text(str(pf.get("exception") or ""))
            row = f"- {contrast}: {point}" if contrast else f"- {point}"
            if exc:
                row += f" (예외: {exc})"
            lines.append(row)
    return "\n".join(lines).strip()


def build_concept_tasks(
    repo_root: Path,
    image_path_mode: str,
    allow_scin: bool,
    include_concept_figures: bool,
    abstain_ratio: float,
    seed: int,
    license_audit: dict[str, Any],
    stats: Counter,
) -> tuple[list[dict[str, Any]], list[dict[str, str]]]:
    """개념 정리본에서 RAG 근거 답변, 비교 답변, 근거 없음 거절(abstain), 개념 그림 VQA 및 CPT 리플레이 텍스트를 생성한다."""
    concepts_dir = repo_root / "content" / "concepts"
    records: list[dict[str, Any]] = []
    replay_texts: list[dict[str, str]] = []
    parsed_concepts: list[dict[str, Any]] = []

    if not concepts_dir.exists():
        return records, replay_texts

    for md_path in sorted(concepts_dir.rglob("*.md")):
        text = md_path.read_text(encoding="utf-8", errors="ignore")
        meta, _ = fm.split_frontmatter(text)
        doc_id = str(meta.get("id") or md_path.stem)
        title = str(meta.get("title") or "").strip()
        if not title:
            continue

        topic = normalize_group_token(meta.get("topic") or "general")
        cond = str(meta.get("condition") or title).strip()
        group_key = f"{topic}::{normalize_group_token(cond)}"
        excerpt = _format_concept_excerpt(meta)
        parsed_concepts.append({
            "id": doc_id,
            "topic": topic,
            "condition": cond,
            "title": title,
            "group_key": group_key,
            "excerpt": excerpt,
            "meta": meta,
        })
        replay_texts.append({"id": f"replay::{doc_id}", "text": excerpt, "source": "medkos_concept"})

        # 3c. 긍정 RAG 근거 답변 (기준 + 예외 보존)
        ans_lines: list[str] = []
        summary = meta.get("summary") or []
        if isinstance(summary, list) and summary:
            ans_lines.append(f"근거 문서 [{doc_id}]에 따른 핵심 정리입니다.")
            for s in summary[:4]:
                ans_lines.append(f"- {clean_html_to_text(str(s))} [{doc_id}]")
        criteria = meta.get("criteria") or []
        if isinstance(criteria, list) and criteria:
            ans_lines.append("\n판단·치료 기준 및 예외:")
            for c in criteria[:5]:
                if not isinstance(c, dict):
                    continue
                name = clean_html_to_text(str(c.get("name") or ""))
                stmt = clean_html_to_text(str(c.get("statement") or ""))
                exc = clean_html_to_text(str(c.get("exceptions") or ""))
                line = f"- **{name}**: {stmt} [{doc_id}]" if name else f"- {stmt} [{doc_id}]"
                if exc:
                    line += f" / 예외·주의: {exc} [{doc_id}]"
                ans_lines.append(line)

        if ans_lines:
            q_kind = str(meta.get("objective_kind") or "핵심 기준").strip()
            user_text = (
                f"[근거 문서]\n{excerpt}\n\n"
                f"[질문]\n{cond}의 {q_kind}과 예외·주의사항을 제공된 근거 문서만 바탕으로 문서 ID를 인용해 한국어로 답하세요."
            )
            records.append({
                "id": f"rag::{doc_id}",
                "task": "rag_grounded",
                "source": "concept_criteria",
                "group_key": group_key,
                "modality": "TEXT",
                "license": "medkos_text",
                "gold_answer": doc_id,
                "image_path": None,
                "messages": make_messages(SYSTEM_RAG_GROUNDED, user_text, "\n".join(ans_lines)),
            })
            stats["task_rag_grounded"] += 1

        # 3d. 다질환/개념 비교 함정 답변 (비교 문항 취약점 보강)
        pitfalls = meta.get("pitfalls") or []
        if isinstance(pitfalls, list):
            for idx, pf in enumerate(pitfalls[:2]):
                if not isinstance(pf, dict) or not pf.get("contrast") or not pf.get("point"):
                    continue
                contrast = clean_html_to_text(str(pf["contrast"]))
                point = clean_html_to_text(str(pf["point"]))
                exc = clean_html_to_text(str(pf.get("exception") or ""))
                ans = f"근거 문서 [{doc_id}]에 따른 **{contrast}** 비교입니다.\n\n- **핵심 차이**: {point} [{doc_id}]"
                if exc:
                    ans += f"\n- **예외·주의**: {exc} [{doc_id}]"
                user_text = (
                    f"[근거 문서]\n{excerpt}\n\n"
                    f"[질문]\n'{contrast}'의 차이와 방향(무엇을 우선·회피해야 하는지), 예외 조건을 근거 문서 ID를 인용해 비교 설명하세요."
                )
                records.append({
                    "id": f"rag_cmp::{doc_id}::{idx+1}",
                    "task": "rag_grounded",
                    "source": "concept_pitfall",
                    "group_key": group_key,
                    "modality": "TEXT",
                    "license": "medkos_text",
                    "gold_answer": doc_id,
                    "image_path": None,
                    "messages": make_messages(SYSTEM_RAG_GROUNDED, user_text, ans),
                })
                stats["task_rag_compare"] += 1

        # 3e. 개념 정리본 첨부 그림 VQA
        if include_concept_figures:
            figs = meta.get("figures") or []
            if isinstance(figs, list):
                for fidx, fig in enumerate(figs):
                    if not isinstance(fig, dict) or not fig.get("file"):
                        continue
                    img_file = _resolve_concept_figure_path(repo_root, str(fig["file"]))
                    fid = f"cfig::{doc_id}::{fig.get('id') or fidx+1}"
                    if not img_file.exists():
                        stats["missing_concept_figure_file"] += 1
                        license_audit["missing_files"].append({"id": fid, "src": str(fig["file"])})
                        continue
                    lic_str = str(fig.get("license") or "").strip()
                    allowed, reason = classify_image_license(lic_str, allow_scin=allow_scin)
                    license_audit["by_license"][lic_str or "<empty>"] += 1
                    if not allowed:
                        stats["excluded_concept_figure_license"] += 1
                        license_audit["excluded"].append({
                            "id": fid,
                            "source": "concept_figure",
                            "license": lic_str,
                            "reason": reason,
                        })
                        continue
                    shows = clean_html_to_text(str(fig.get("shows") or ""))
                    look_for = fig.get("look_for") or []
                    if not shows:
                        continue
                    license_audit["allowed_count"] += 1
                    kind_label = str(fig.get("kind") or "의학 영상").upper()
                    prompt = f"제시된 {kind_label} 영상에서 관찰되는 핵심 소견과 확인해야 할 단서를 한국어로 설명하세요."
                    ans_parts = [f"- **핵심 소견**: {shows} [{doc_id}]"]
                    if isinstance(look_for, list) and look_for:
                        ans_parts.append("- **확인 단서**:")
                        for lf in look_for:
                            ans_parts.append(f"  - {clean_html_to_text(str(lf))}")
                    img_str = format_image_path(img_file, repo_root, image_path_mode)
                    records.append({
                        "id": fid,
                        "task": "concept_figure_vqa",
                        "source": "concept_figure",
                        "group_key": group_key,
                        "modality": kind_label,
                        "license": lic_str,
                        "gold_answer": doc_id,
                        "image_path": img_str,
                        "messages": make_messages(
                            SYSTEM_IMAGE_FINDING,
                            prompt,
                            "\n".join(ans_parts),
                            image_path=img_str,
                        ),
                    })
                    stats["task_concept_figure_vqa"] += 1

    # 3f. 부정 근거 거절(Abstention) 학습 데이터 — 다른 topic 문서를 매칭
    if abstain_ratio > 0 and len(parsed_concepts) >= 2:
        rng = random.Random(seed + 101)
        n_abstain = max(1, int(round(len(parsed_concepts) * abstain_ratio)))
        candidates = parsed_concepts[:]
        rng.shuffle(candidates)
        for c_q in candidates:
            if stats["task_rag_abstain"] >= n_abstain:
                break
            others = [c for c in parsed_concepts if c["topic"] != c_q["topic"] and c["id"] != c_q["id"]]
            if not others:
                continue
            c_ctx = rng.choice(others)
            user_text = (
                f"[근거 문서]\n{c_ctx['excerpt']}\n\n"
                f"[질문]\n{c_q['condition']}의 핵심 치료·진단 기준을 제공된 근거 문서만 바탕으로 답하세요."
            )
            assistant_text = (
                f"제공된 근거 문서([{c_ctx['id']}])에는 '{c_q['condition']}'에 대한 정보가 없습니다. "
                "근거 없음 — 추측하지 않고 추가 검색 또는 원문 확인이 필요합니다."
            )
            records.append({
                "id": f"rag_abstain::{c_q['id']}__vs__{c_ctx['id']}",
                "task": "rag_abstain",
                "source": "concept_abstain",
                "group_key": c_q["group_key"],
                "modality": "TEXT",
                "license": "medkos_text",
                "gold_answer": "ABSTAIN",
                "image_path": None,
                "messages": make_messages(SYSTEM_RAG_GROUNDED, user_text, assistant_text),
            })
            stats["task_rag_abstain"] += 1

    return records, replay_texts


# ---------------------------------------------------------------------------
# 4. Private Harrison 22e chunker (optional, never written into content/ or docs/)
# ---------------------------------------------------------------------------

def _assert_safe_harrison_out_dir(repo_root: Path, out_dir: Path) -> None:
    resolved_out = out_dir.resolve()
    for forbidden in ("content", "docs"):
        fb = (repo_root / forbidden).resolve()
        if resolved_out == fb or fb in resolved_out.parents:
            raise ValueError(
                f"저작권 보호 거부: --harrison-dir 사용 시 --out-dir ({resolved_out}) 는 "
                f"{forbidden}/ 내부일 수 없습니다. build/ 또는 Google Drive 폴더를 사용하세요."
            )


def _chunk_harrison_text(text: str, source_name: str, pages_per_chunk: int) -> list[dict[str, str]]:
    """'===== [H22 p.N] =====' 마커 기준으로 쪽을 묶어 chunk 리스트를 반환한다."""
    matches = list(_HARRISON_PAGE_RE.finditer(text))
    if not matches:
        # 마커가 없으면 문단 길이 기준으로 약 3,500자씩 분할
        clean = text.strip()
        if not clean:
            return []
        chunks = []
        step = 3500
        for idx in range(0, len(clean), step):
            seg = clean[idx: idx + step].strip()
            if len(seg) < 120:
                continue
            chunks.append({
                "id": f"harrison::{source_name}::seg{idx // step + 1:03d}",
                "citation": f"harrison-22: {source_name} seg{idx // step + 1}",
                "text": seg,
            })
        return chunks

    pages: list[tuple[str, str, str]] = []
    for i, m in enumerate(matches):
        ed = m.group(1)
        pno = m.group(2)
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        body = text[start:end].strip()
        if body:
            pages.append((ed, pno, body))

    chunks = []
    for i in range(0, len(pages), max(1, pages_per_chunk)):
        grp = pages[i: i + max(1, pages_per_chunk)]
        ed = grp[0][0]
        p_lo, p_hi = grp[0][1], grp[-1][1]
        page_label = f"p.{p_lo}" if p_lo == p_hi else f"p.{p_lo}-{p_hi}"
        joined = "\n\n".join(f"[H{ed} p.{p}] {b}" for _, p, b in grp)
        chunks.append({
            "id": f"harrison::{source_name}::{page_label}",
            "citation": f"harrison-{ed}: {source_name} {page_label}",
            "text": joined,
        })
    return chunks


def _extract_key_sentences(text: str, max_sentences: int = 4) -> list[str]:
    """교과서 원문에서 사실 변형 없이 핵심 정의·치료·진단 문장을 결정론적으로 뽑는다."""
    flat = re.sub(r"\s+", " ", text).strip()
    sents = re.split(r"(?<=[.!?])\s+", flat)
    keywords = (
        "first-line", "treatment", "therapy", "diagnosis", "recommended",
        "contraindicated", "avoid", "indicated", "most common", "gold standard",
        "prognosis", "mortality", "should be", "is defined as",
    )
    scored: list[tuple[int, int, str]] = []
    for idx, s in enumerate(sents):
        s_clean = s.strip()
        if len(s_clean) < 40 or len(s_clean) > 360:
            continue
        low = s_clean.lower()
        score = sum(1 for kw in keywords if kw in low)
        if score > 0:
            scored.append((score, -idx, s_clean))
    scored.sort(reverse=True)
    picked = [s for _, _, s in scored[:max_sentences]]
    if not picked:
        picked = [s.strip() for s in sents if 40 <= len(s.strip()) <= 320][:max_sentences]
    return picked


def build_harrison_outputs(
    harrison_dir: Path,
    out_dir: Path,
    pages_per_chunk: int,
    replay_texts: list[dict[str, str]],
    replay_ratio: float,
    seed: int,
    harrison_qa_jsonl: Path | None,
    stats: Counter,
) -> dict[str, int]:
    """비공개 해리슨 22판 폴더에서 CPT JSONL, 리플레이 혼합 CPT JSONL, 근거 발췌 SFT JSONL을 생성한다."""
    chunks: list[dict[str, str]] = []
    files = sorted(
        p for p in harrison_dir.rglob("*")
        if p.is_file() and p.suffix.lower() in (".txt", ".md", ".jsonl")
    )
    for fp in files:
        if fp.suffix.lower() == ".jsonl":
            with fp.open(encoding="utf-8", errors="ignore") as f:
                for line_no, line in enumerate(f, 1):
                    line = line.strip()
                    if not line:
                        continue
                    obj = json.loads(line)
                    t = str(obj.get("text") or obj.get("content") or "").strip()
                    if len(t) < 80:
                        continue
                    cit = str(obj.get("citation") or obj.get("id") or f"{fp.stem}:{line_no}")
                    chunks.append({"id": f"harrison::{fp.stem}:{line_no}", "citation": cit, "text": t})
        else:
            raw = fp.read_text(encoding="utf-8", errors="ignore")
            chunks.extend(_chunk_harrison_text(raw, fp.stem, pages_per_chunk))

    cpt_path = out_dir / "harrison_cpt.jsonl"
    with cpt_path.open("w", encoding="utf-8") as f:
        for ch in chunks:
            f.write(json.dumps({"id": ch["id"], "text": ch["text"], "source": "harrison22", "citation": ch["citation"]}, ensure_ascii=False) + "\n")

    # CPT + 한국어 MedKOS 개념 리플레이 (영어 편향·한국어 망각 방지)
    rng = random.Random(seed + 7)
    n_replay = min(len(replay_texts), max(1, int(round(len(chunks) * replay_ratio)))) if (chunks and replay_texts) else 0
    replay_sample = rng.sample(replay_texts, n_replay) if n_replay else []
    cpt_mixed = [
        {"id": ch["id"], "text": ch["text"], "source": "harrison22", "citation": ch["citation"]}
        for ch in chunks
    ] + replay_sample
    rng.shuffle(cpt_mixed)
    cpt_mix_path = out_dir / "harrison_cpt_with_replay.jsonl"
    with cpt_mix_path.open("w", encoding="utf-8") as f:
        for row in cpt_mixed:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")

    # 발췌 기반 근거 추출 SFT (LLM 창작 없음 — 원문 핵심 문장 + 출처 표기 보존)
    sft_rows: list[dict[str, Any]] = []
    for ch in chunks:
        key_sents = _extract_key_sentences(ch["text"], max_sentences=4)
        if not key_sents:
            continue
        user_text = (
            f"[교과서 발췌 — {ch['citation']}]\n{ch['text'][:4500]}\n\n"
            "[요청]\n위 발췌문에서 진단·치료·금기·정의와 관련된 핵심 문장을 원문 근거대로 뽑고 "
            f"[{ch['citation']}] 출처를 붙여 정리하세요. 발췌문에 없는 내용은 추가하지 마세요."
        )
        assistant_text = "\n".join(f"- {s} [{ch['citation']}]" for s in key_sents)
        sft_rows.append({
            "id": f"hsft::{ch['id']}",
            "task": "harrison_rag_sft",
            "source": "harrison22",
            "group_key": f"harrison::{ch['citation']}",
            "modality": "TEXT",
            "license": "private_local_only",
            "gold_answer": ch["citation"],
            "image_path": None,
            "messages": make_messages(SYSTEM_HARRISON_READER, user_text, assistant_text),
        })

    # 선택: 사용자가 별도로 검증해 둔 해리슨 QA JSONL 병합
    extra_qa_count = 0
    if harrison_qa_jsonl and harrison_qa_jsonl.exists():
        with harrison_qa_jsonl.open(encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                obj = json.loads(line)
                if "messages" in obj:
                    sft_rows.append(obj)
                    extra_qa_count += 1

    hsft_path = out_dir / "harrison_rag_sft.jsonl"
    with hsft_path.open("w", encoding="utf-8") as f:
        for row in sft_rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")

    stats["harrison_files"] = len(files)
    stats["harrison_chunks"] = len(chunks)
    stats["harrison_cpt_mixed"] = len(cpt_mixed)
    stats["harrison_rag_sft"] = len(sft_rows)
    return {
        "files": len(files),
        "chunks": len(chunks),
        "replay_added": len(replay_sample),
        "cpt_mixed_total": len(cpt_mixed),
        "rag_sft_total": len(sft_rows),
        "extra_qa_merged": extra_qa_count,
    }


# ---------------------------------------------------------------------------
# 5. Anti-leakage grouped split
# ---------------------------------------------------------------------------

def split_grouped(
    records: list[dict[str, Any]],
    val_ratio: float = 0.10,
    seed: int = 42,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """같은 group_key 가 train 과 val 양쪽에 찢어지지 않도록 태스크 층화 그룹 분할을 수행한다."""
    if not records:
        return [], []
    if val_ratio <= 0:
        return list(records), []

    rng = random.Random(seed)

    # group_key → 대표 task(가장 희귀/우선순위 높은 태스크 기준)
    priority = {
        "imaging_vqa": 0,
        "concept_figure_vqa": 1,
        "rag_abstain": 2,
        "rag_grounded": 3,
        "text_mcq": 4,
    }
    by_group: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for r in records:
        by_group[str(r["group_key"])].append(r)

    buckets: dict[str, list[str]] = defaultdict(list)
    for gk, items in by_group.items():
        primary_task = min((it["task"] for it in items), key=lambda t: priority.get(t, 99))
        buckets[primary_task].append(gk)

    val_groups: set[str] = set()
    for task_name, gks in sorted(buckets.items()):
        gks_sorted = sorted(gks)
        rng.shuffle(gks_sorted)
        total_in_bucket = sum(len(by_group[g]) for g in gks_sorted)
        target_val = max(1, int(round(total_in_bucket * val_ratio))) if len(gks_sorted) >= 2 else 0
        acc = 0
        for g in gks_sorted:
            if acc >= target_val:
                break
            val_groups.add(g)
            acc += len(by_group[g])

    train = [r for r in records if str(r["group_key"]) not in val_groups]
    val = [r for r in records if str(r["group_key"]) in val_groups]
    return train, val


def build_eval_benchmark(val_records: list[dict[str, Any]], max_per_task: int = 80, seed: int = 42) -> list[dict[str, Any]]:
    """base vs fine-tuned A/B 평가를 위한 균형 평가 세트를 추출한다."""
    rng = random.Random(seed + 19)
    by_task: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for r in val_records:
        if r["task"] in ("imaging_vqa", "text_mcq", "rag_abstain"):
            by_task[r["task"]].append(r)

    out: list[dict[str, Any]] = []
    for task in ("text_mcq", "imaging_vqa", "rag_abstain"):
        items = list(by_task.get(task, []))
        rng.shuffle(items)
        for r in items[:max_per_task]:
            user_msg = r["messages"][1]
            user_prompt = ""
            for c in user_msg["content"]:
                if c.get("type") == "text":
                    user_prompt = c["text"]
                    break
            out.append({
                "id": r["id"],
                "task": r["task"],
                "source": r["source"],
                "modality": r["modality"],
                "gold_answer": r["gold_answer"],
                "image_path": r.get("image_path"),
                "system": r["messages"][0]["content"][0]["text"],
                "prompt": user_prompt,
                "reference_answer": r["messages"][2]["content"][0]["text"],
            })
    return out


# ---------------------------------------------------------------------------
# 6. CLI
# ---------------------------------------------------------------------------

def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="Build MedGemma 2 E4B LoRA SFT dataset from MedKOS")
    ap.add_argument("--repo-root", type=Path, default=ROOT, help="MedKOS 저장소 루트")
    ap.add_argument("--out-dir", type=Path, default=ROOT / "build" / "medgemma_sft", help="출력 디렉터리 (build/ 권장)")
    ap.add_argument("--image-path-mode", choices=("repo_relative", "absolute"), default="repo_relative")
    ap.add_argument("--allow-scin", action="store_true", help="SCIN 데이터 사용 약관을 직접 확인한 경우에만 허용")
    ap.add_argument("--include-concept-figures", action=argparse.BooleanOptionalAction, default=True)
    ap.add_argument("--skip-synthetic-figures", action=argparse.BooleanOptionalAction, default=True)
    ap.add_argument("--abstain-ratio", type=float, default=0.12, help="개념 수 대비 근거 없음 거절 샘플 비율")
    ap.add_argument("--val-ratio", type=float, default=0.10)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--max-per-task", type=int, default=0, help="태스크당 최대 개수(0=제한 없음, 빠른 테스트용)")
    ap.add_argument("--eval-max-per-task", type=int, default=80)
    ap.add_argument("--harrison-dir", type=Path, default=None, help="비공개 해리슨 22판 txt/md/jsonl 폴더(선택)")
    ap.add_argument("--harrison-pages-per-chunk", type=int, default=3)
    ap.add_argument("--harrison-replay-ratio", type=float, default=0.25, help="해리슨 CPT 에 섞을 MedKOS 한국어 개념 비율")
    ap.add_argument("--harrison-qa-jsonl", type=Path, default=None, help="별도 검증된 해리슨 QA JSONL 병합(선택)")
    ap.add_argument("--dry-run", action="store_true")
    return ap.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    repo_root = args.repo_root.resolve()
    out_dir = args.out_dir.resolve()

    if args.harrison_dir is not None:
        _assert_safe_harrison_out_dir(repo_root, out_dir)

    stats: Counter = Counter()
    license_audit: dict[str, Any] = {
        "allow_scin": bool(args.allow_scin),
        "allowed_count": 0,
        "by_license": Counter(),
        "excluded": [],
        "missing_files": [],
    }

    q_records = build_imaging_and_text_mcq(
        repo_root=repo_root,
        image_path_mode=args.image_path_mode,
        allow_scin=args.allow_scin,
        skip_synthetic_figures=args.skip_synthetic_figures,
        license_audit=license_audit,
        stats=stats,
    )
    c_records, replay_texts = build_concept_tasks(
        repo_root=repo_root,
        image_path_mode=args.image_path_mode,
        allow_scin=args.allow_scin,
        include_concept_figures=args.include_concept_figures,
        abstain_ratio=args.abstain_ratio,
        seed=args.seed,
        license_audit=license_audit,
        stats=stats,
    )

    all_records = q_records + c_records

    if args.max_per_task and args.max_per_task > 0:
        rng = random.Random(args.seed)
        capped: list[dict[str, Any]] = []
        by_t: dict[str, list[dict[str, Any]]] = defaultdict(list)
        for r in all_records:
            by_t[r["task"]].append(r)
        for t, items in sorted(by_t.items()):
            rng.shuffle(items)
            capped.extend(items[: args.max_per_task])
        all_records = capped

    train, val = split_grouped(all_records, val_ratio=args.val_ratio, seed=args.seed)
    eval_bench = build_eval_benchmark(val, max_per_task=args.eval_max_per_task, seed=args.seed)

    train_groups = {r["group_key"] for r in train}
    val_groups = {r["group_key"] for r in val}
    overlap = sorted(train_groups & val_groups)

    task_counts_train = dict(Counter(r["task"] for r in train))
    task_counts_val = dict(Counter(r["task"] for r in val))
    multimodal_total = sum(1 for r in all_records if r.get("image_path"))

    report: dict[str, Any] = {
        "total_records": len(all_records),
        "multimodal_records": multimodal_total,
        "text_only_records": len(all_records) - multimodal_total,
        "train_count": len(train),
        "val_count": len(val),
        "eval_benchmark_count": len(eval_bench),
        "group_overlap_count": len(overlap),
        "train_by_task": task_counts_train,
        "val_by_task": task_counts_val,
        "stats": dict(sorted(stats.items())),
        "image_path_mode": args.image_path_mode,
        "skip_synthetic_figures": bool(args.skip_synthetic_figures),
        "allow_scin": bool(args.allow_scin),
    }

    if not args.dry_run:
        out_dir.mkdir(parents=True, exist_ok=True)
        with (out_dir / "train.jsonl").open("w", encoding="utf-8") as f:
            for r in train:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
        with (out_dir / "val.jsonl").open("w", encoding="utf-8") as f:
            for r in val:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
        with (out_dir / "eval_benchmark.jsonl").open("w", encoding="utf-8") as f:
            for r in eval_bench:
                f.write(json.dumps(r, ensure_ascii=False) + "\n")

        if args.harrison_dir is not None:
            if not args.harrison_dir.exists():
                raise FileNotFoundError(f"--harrison-dir 경로가 없습니다: {args.harrison_dir}")
            h_info = build_harrison_outputs(
                harrison_dir=args.harrison_dir,
                out_dir=out_dir,
                pages_per_chunk=args.harrison_pages_per_chunk,
                replay_texts=replay_texts,
                replay_ratio=args.harrison_replay_ratio,
                seed=args.seed,
                harrison_qa_jsonl=args.harrison_qa_jsonl,
                stats=stats,
            )
            report["harrison"] = h_info
            report["stats"] = dict(sorted(stats.items()))

        license_audit_serializable = dict(license_audit)
        license_audit_serializable["by_license"] = dict(license_audit["by_license"].most_common())
        license_audit_serializable["excluded_count"] = len(license_audit["excluded"])
        license_audit_serializable["missing_count"] = len(license_audit["missing_files"])
        (out_dir / "license_audit.json").write_text(
            json.dumps(license_audit_serializable, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        (out_dir / "build_report.json").write_text(
            json.dumps(report, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
