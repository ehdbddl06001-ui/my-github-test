"""
export_usmle_web.py — content/usmle/*.md 를 웹 퀴즈용 JS 번들로 내보낸다.

MedKOS 원칙: Markdown(content/usmle/*.md)이 원본, 웹 번들은 파생물이다.
KMLE의 `quiz.py --export`(JSON→docs/questions.js)와 대칭이며, 이쪽은
frontmatter가 붙은 .md 를 읽어 docs/questions_usmle.js 를 만든다.

산출물: window.USMLE_QUESTIONS — 달별 조각 docs/q/usmle-<YYYY-MM>.js + 목록 docs/q/manifest.js
  (2026-12-09 web_chunks.py — 옛 통짜 파일 docs/questions_usmle.js 는 조각을 쓴 뒤 지운다)
  각 레코드: id, exam, step, subject, subtopic, type, difficulty,
             vignette, question, options[], answer(1-based), explanationText, source

사용: python pipelines/export_usmle_web.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from frontmatter import load
from gen_ecg_svg import ecg_svg
from question_design import design_record, review_status
from concepts import learning_fields

ROOT = Path(__file__).resolve().parent.parent
USMLE_DIR = ROOT / "content" / "usmle"
OUT = ROOT / "docs" / "questions_usmle.js"

LETTERS = {c: i + 1 for i, c in enumerate("ABCDE")}


def split_stem(stem: str) -> tuple[str, str]:
    """증례 본문(vignette)과 마지막 질문 문장(question)을 분리한다."""
    stem = (stem or "").strip()
    parts = re.split(r"(?<=[.?!])\s+", stem)
    if len(parts) >= 2:
        return " ".join(parts[:-1]).strip(), parts[-1].strip()
    return "", stem


def clean_option(opt: str) -> str:
    """'A. 텍스트' → '텍스트' (앞 글머리 라벨 제거; 웹에서 A~E를 다시 붙인다)."""
    return re.sub(r"^\s*[A-E][.)]\s*", "", str(opt)).strip()


def explanation_text(body: str) -> str:
    """본문의 '## 정답 및 해설' 섹션을 사람이 읽을 텍스트로 추출한다."""
    if "## 정답 및 해설" not in body:
        return ""
    sec = body.split("## 정답 및 해설", 1)[1]
    lines: list[str] = []
    for raw in sec.splitlines():
        s = raw.rstrip()
        if s.strip().startswith(">"):   # '> 정답: X' 인용줄은 앱이 채점으로 표시하므로 제외
            continue
        lines.append(s.replace("**", ""))
    return "\n".join(lines).strip()


def explanation_items(body: str) -> list[dict]:
    """'## 정답 및 해설'의 `- **키**: 값` 불릿을 [{k, v}] 로 파싱한다.
    값이 여러 줄로 감싸져 있으면 한 값으로 병합한다(웹이 항목별 박스로 렌더)."""
    if "## 정답 및 해설" not in body:
        return []
    sec = body.split("## 정답 및 해설", 1)[1]
    items: list[dict] = []
    cur: dict | None = None
    for raw in sec.splitlines():
        st = raw.strip()
        if st.startswith(">"):          # '> 정답: X' 인용줄 제외
            continue
        m = re.match(r"^-\s*\*\*(.+?)\*\*\s*[:：]?\s*(.*)$", st)
        if m:
            if cur:
                items.append(cur)
            cur = {"k": m.group(1).strip(), "v": m.group(2).strip()}
        elif cur is not None and st:     # 이어지는 줄 병합
            # 보기별 반박 하위 불릿(`- A: …`, `(A) …`)은 '\n'으로 보존해 웹이 줄로 렌더.
            # 국시형 하위 불릿(`- ① …`)도 같은 규칙으로 줄을 나눈다(imaging 카드).
            is_sub = re.match(r"^[-*•]?\s*(?:\(?[A-E]\)?\s*[:.)]|[①②③④⑤])", st)
            piece = re.sub(r"^[-*•]\s*", "", st)   # 하위 불릿의 글머리 '- ' 제거
            sep = "\n" if (is_sub and cur["v"]) else (" " if cur["v"] else "")
            cur["v"] = cur["v"] + sep + piece
    if cur:
        items.append(cur)
    for it in items:
        it["v"] = it["v"].replace("**", "").strip()
    return items


def render_figure(fig: dict | None, fname: str = "") -> str:
    """frontmatter의 figure 명세를 인라인 SVG 문자열로 렌더한다.
    - type=ecg        : gen_ecg_svg 로 수식 합성(리듬형).
    - type=ecg_signal : assets/ecg/*.json(실데이터)을 render_signal_svg 로 렌더."""
    if not isinstance(fig, dict):
        return ""
    kind = fig.get("type")
    try:
        if kind == "ecg":
            return ecg_svg(
                rhythm=fig.get("rhythm", "sinus"),
                rate=fig.get("rate"),                 # None이면 리듬별 기본값
                seconds=float(fig.get("seconds", 6)),
                label=fig.get("label"),
            )
        if kind == "ecg_signal":
            from render_signal_svg import svg_from_asset
            src = fig.get("source")
            if src:
                path = src if str(src).startswith("/") else str(ROOT / src)
                return svg_from_asset(path, lead=fig.get("lead"),
                                      seconds=fig.get("seconds"),
                                      label=fig.get("label"))
        if kind == "image":                       # 오픈데이터 실제 영상(PNG/JPG, docs/ 기준 상대경로)
            src = str(fig.get("src", "")).strip()
            if src:
                cap = str(fig.get("caption", "") or "")
                alt = str(fig.get("alt", "") or "임상 영상")

                def esc(t: str) -> str:
                    return (t.replace("&", "&amp;").replace("<", "&lt;")
                            .replace(">", "&gt;").replace('"', "&quot;"))
                return (f'<figure class="imgfig"><img src="{esc(src)}" alt="{esc(alt)}" loading="lazy" data-zoom="1">'
                        + (f"<figcaption>{esc(cap)}</figcaption>" if cap else "") + "</figure>")
        if kind == "ecg12":                       # 12유도 실데이터(PTB-XL 등)
            from render_signal_svg import svg12_from_asset
            src = fig.get("source")
            if src:
                path = src if str(src).startswith("/") else str(ROOT / src)
                return svg12_from_asset(path, label=fig.get("label"))
    except Exception as e:  # 생성/로드 실패해도 문항은 살린다
        print(f"[figure] {fname}: {e}")
    return ""


def build_record(path: Path) -> dict | None:
    d = load(path)
    if d.errors:
        print(f"[SKIP] {path.name}: {d.errors}")
        return None
    m = d.meta
    vignette, question = split_stem(m.get("stem", ""))
    ans = str(m.get("answer", "")).strip().upper()
    subject = m.get("exam_subject") or m.get("topic", "")
    figure_svg = render_figure(m.get("figure"), path.name)
    return {
        "id": d.id,
        "exam": "usmle",
        "step": m.get("step", ""),
        "subject": subject,
        "subject_file": subject,
        "subtopic": m.get("subtopic", ""),
        "type": m.get("subtopic", ""),
        "difficulty": m.get("difficulty"),
        "created": str(m.get("date", "") or ""),   # '오늘의 문항'(웹 today 모드) 필터용
        "vignette": vignette,
        "question": question,
        "options": [clean_option(o) for o in m.get("choices", [])],
        "answer": LETTERS.get(ans, 0),
        "explanationText": explanation_text(d.body),
        "explanationItems": explanation_items(d.body),
        "source": m.get("source", ""),
        # 구조화 임상 자료(선택): 활력징후·검사소견 박스, 해설 부록(결정표 등)
        "vitals": m.get("vitals", []) or [],
        "labs": m.get("labs", []) or [],
        "appendix": m.get("appendix") or None,
        "design": design_record(m),                 # 채점 후 「정보를 어떻게 선별했는가」(없으면 null)
        "reviewStatus": review_status(m),
        **learning_fields(m),                 # 오답 뒤 학습 흐름(objective·distractors·casePath)
        "figureSvg": figure_svg,
    }


def load_records() -> list[dict]:
    """content/usmle/*.md 를 읽어 퀴즈용 레코드 리스트로 반환(웹·CLI 공용)."""
    records = []
    for p in sorted(USMLE_DIR.glob("*.md")):
        rec = build_record(p)
        if rec:
            records.append(rec)
    return records


def main() -> int:
    records = load_records()
    import web_chunks          # 여기서 읽는다 — 다른 내보내기가 이 모듈의 함수만 빌려 쓸 때는 필요 없다
    web_chunks.write_array("usmle", "USMLE_QUESTIONS", records,
                           source="content/usmle/*.md", script="export_usmle_web.py", legacy=OUT)
    steps = {}
    for r in records:
        steps[r["step"]] = steps.get(r["step"], 0) + 1
    print(f"생성: {web_chunks.summary('usmle')} ({len(records)}문항)  " + ", ".join(f"{k}:{v}" for k, v in sorted(steps.items())))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
